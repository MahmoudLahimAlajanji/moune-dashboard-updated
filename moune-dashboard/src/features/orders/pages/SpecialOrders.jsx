import { useOptions } from '../../../hooks/useDashboardData';
import { useState } from 'react';
import { decideSpecialOrderApi } from '../../../api/ordersApi';
import Button from '../../../components/ui/Button';
import InputField from '../../../components/ui/InputField';
import Modal from '../../../components/ui/Modal';
import { Details, ResourceList, SaveModal } from '../../../components/ui/Resource';
import { column, dateOf, labelOf, statuses } from '../../../components/ui/labels';
import OrderLines from '../components/OrderLines';

const path = '/special-orders';
const unitPricePattern = '[0-9]+([.][0-9]{1,2})?';
const validPrice = new RegExp('^' + unitPricePattern + '$');
const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const isUnderReview = status => status === 'REQUESTED' || status === 'PENDING';
const statusLabel = status => isUnderReview(status) ? 'قيد المراجعة'
  : status === 'QUOTED' ? 'بانتظار ردّ الزبون' : labelOf(statuses, status);

function quoteTotal(lines, prices) {
  let total = 0;
  for (const line of lines) {
    const price = prices.get(String(line.id));
    if (typeof price !== 'string' || !validPrice.test(price)) return null;
    const [whole, fraction = ''] = price.split('.');
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    total += cents * Number(line.quantity);
    if (!Number.isSafeInteger(total)) return null;
  }
  return total;
}

function QuoteForm({ row, lines, onClose }) {
  const [prices, setPrices] = useState(() => new Map(
    lines.map(line => [String(line.id), '']),
  ));
  const total = quoteTotal(lines, prices);

  function sendQuote(form) {
    const fields = lines.map(line => ({ id: line.id, unitPrice: form.get(`line-${line.id}`) }));
    if (quoteTotal(lines, new Map(fields.map(field => [String(field.id), field.unitPrice]))) === null) {
      throw new Error('أدخل سعر وحدة صالحًا لكل بند.');
    }
    return decideSpecialOrderApi(row.id, { status: 'QUOTED', lines: fields });
  }

  return <SaveModal title={`تسعير طلب المناسبة رقم ${row.id}`} onClose={onClose} paths={[path]}
    onSave={sendQuote} label="إرسال عرض السعر">
    <div className="grid gap-3">
      {lines.map(line => {
        const id = String(line.id);
        const title = line.item?.name ?? line.box?.name ?? line.name ?? `البند ${line.id}`;
        return <InputField key={id} label={`سعر وحدة ${title} — الكمية ${line.quantity}`}
          name={`line-${id}`} value={prices.get(id)} inputMode="decimal" pattern={unitPricePattern}
          onChange={event => {
            const value = event.target.value;
            setPrices(previous => new Map(previous).set(id, value));
          }} required />;
      })}
      <p className="rounded-lg border border-(--line) px-4 py-3" role="status">
        إجمالي عرض السعر{' '}
        {total === null ? '— أكمل أسعار البنود' : <strong><bdi>{money.format(total / 100)} SYP</bdi></strong>}
      </p>
    </div>
  </SaveModal>;
}

export default function SpecialOrders() {
  const [dialog, setDialog] = useState(null);
  const row = dialog?.row;
  const rawLines = row?.items ?? row?.lines;
  const products = useOptions('/items', undefined, Boolean(rawLines?.some?.(line => line.itemId)));
  const boxes = useOptions('/boxes/all', undefined, Boolean(rawLines?.some?.(line => line.boxId)));
  const productsById = new Map((products.data ?? []).map(item => [String(item.id), item]));
  const boxesById = new Map((boxes.data ?? []).map(box => [String(box.id), box]));
  const lines = Array.isArray(rawLines) ? rawLines.map(line => {
    const item = productsById.get(String(line.itemId));
    const box = boxesById.get(String(line.boxId));
    return {
      ...line,
      name: line.name || item?.name || box?.name,
      catalogPrice: line.item?.price ?? line.box?.totalPrice ?? line.box?.price ??
        item?.price ?? box?.totalPrice ?? box?.price,
    };
  }) : rawLines;
  const customers = useOptions('/users', { role: 'CUSTOMER' });
  const namesById = new Map((customers.data ?? []).map(customer => [String(customer.id), customer.fullName]));

  function customerName(order) {
    const id = order.customerId ?? order.userId ?? order.customer?.id ?? order.user?.id;
    return order.customer?.fullName || order.user?.fullName || order.customerName || order.customerFullName ||
      namesById.get(String(id)) || (id != null ? `زبون رقم ${id}` : 'الاسم غير متاح');
  }

  const canReview = isUnderReview(row?.status);
  const canQuote = Array.isArray(lines) && lines.length > 0 && lines.length <= 50 &&
    lines.every(line => Number.isInteger(line.id) && line.id > 0 &&
      Number.isSafeInteger(Number(line.quantity)) && Number(line.quantity) > 0) &&
    new Set(lines.map(line => line.id)).size === lines.length;
  const close = () => setDialog(null);

  return <>
    <ResourceList path={path} columns={[
      column('رقم الطلب', 'id'),
      column('الزبون', customerName),
      column('الحالة', entry => statusLabel(entry.status)),
      column('تاريخ المناسبة', entry => dateOf(entry.eventDate)),
      column('الإجراءات', entry => <Button variant="secondary"
        onClick={() => setDialog({ kind: 'details', row: entry })}>التفاصيل</Button>),
    ]} />
    {dialog?.kind === 'details' && <Modal title={`طلب مناسبة رقم ${row.id}`} onClose={close}>
      <Details rows={[
        ['الزبون', customerName(row)],
        ['الحالة', statusLabel(row.status)],
        ['تاريخ المناسبة', dateOf(row.eventDate)],
      ]} />
      <OrderLines
        lines={canReview && Array.isArray(lines)
          ? lines.map(line => ({ ...line, unitPrice: line.catalogPrice }))
          : lines}
        priceLabel={canReview ? 'سعر الوحدة بالمتجر' : 'سعر الوحدة بالعرض'}
      />
      {canReview && <>
        {!canQuote && <p className="muted">تعذّر التسعير لأن بيانات بنود الطلب غير مكتملة.</p>}
        <div className="actions">
          <Button disabled={!canQuote} onClick={() => setDialog({ kind: 'quote', row })}>قبول وتسعير</Button>
          <Button variant="danger" onClick={() => setDialog({ kind: 'reject', row })}>رفض الطلب</Button>
        </div>
      </>}
    </Modal>}
    {dialog?.kind === 'reject' && <SaveModal title="رفض طلب المناسبة" onClose={close} paths={[path]}
      onSave={() => decideSpecialOrderApi(row.id, { status: 'REJECTED' })} label="تأكيد الرفض">
      <p>سيظهر الطلب للزبون بحالة «مرفوض».</p>
    </SaveModal>}
    {dialog?.kind === 'quote' && <QuoteForm row={row} lines={lines} onClose={close} />}
  </>;
}
