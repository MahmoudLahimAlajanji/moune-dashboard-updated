import { getOrderPayment, getOrderShipping, nextOrderStatus } from '../orderDetails';
import Button from '../../../components/ui/Button';
import { useState } from 'react';
import { Details, PageHeader, QueryState, ResourceList } from '../../../components/ui/Resource';
import { column, dateOf, labelOf, paymentMethods, statuses } from '../../../components/ui/labels';
import Modal from '../../../components/ui/Modal';
import { useRecord } from '../../../hooks/useDashboardData';
import OrderForm from '../components/OrderForm';
import OrderLines from '../components/OrderLines';
import SpecialOrders from './SpecialOrders';

const orderStatuses = statuses.filter(([value]) => ['PENDING', 'PAID', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(value));

const countryNames = new Intl.DisplayNames(['ar'], { type: 'region' });

function OrderDetails({ order, path, mine, onClose }) {
  const { id } = order;
  const query = useRecord(`${path}/${id}`);
  const [action, setAction] = useState('');
  if (action && query.data) return <OrderForm row={query.data} action={action} onClose={onClose} />;
  return <Modal title={`الطلب رقم ${id}`} onClose={onClose}>
    <QueryState query={query}>{row => {
      const shipping = row.delivery ?? row.shipping ?? {};
      const listedShipping = order.delivery ?? order.shipping ?? {};
      const country = shipping.shipToCountry || row.shipToCountry ||
        listedShipping.shipToCountry || order.shipToCountry || row.address?.country;
      const city = shipping.shipToCity || row.shipToCity || listedShipping.shipToCity || row.address?.city;
      const address = shipping.shipToAddress || row.shipToAddress ||
        listedShipping.shipToAddress || row.address?.addressLine;
      const code = String(country ?? '').trim().toUpperCase();
      const countryName = /^[A-Z]{2}$/.test(code) ? countryNames.of(code) : country;
      const { method, status: paymentStatus } = getOrderPayment(row);
      const { international, carrier, trackingNumber } = getOrderShipping({ ...row, shipToCountry: country });
      const listedPayment = getOrderPayment(order);
      const walletPaid = (method ?? listedPayment.method) === 'WALLET' &&
        (paymentStatus ?? listedPayment.status) === 'PAID';
      const nextStatus = nextOrderStatus(row.status);
      const canUpdate = nextStatus && (!international || (walletPaid && nextStatus !== 'PAID'));
      const terminal = ['DELIVERED', 'CANCELLED'].includes(row.status);
      const customer = row.customer ?? row.user;
      return <>
        <Details rows={[
          ['الحالة', labelOf(statuses, row.status)],
          ['تاريخ الطلب', dateOf(row.createdAt)],
          ...(!mine ? [
            ['العميل', customer?.fullName], ['هاتف العميل', customer?.phone], ['طريقة الدفع', labelOf(paymentMethods, method) ?? 'غير متاحة في تفاصيل الطلب'],
            ['حالة الدفع', labelOf(statuses, paymentStatus) ?? 'غير متاحة في تفاصيل الطلب'], ['الإجمالي', row.total ?? row.totalAmount],
            ...(international && carrier ? [['شركة الشحن', carrier]] : []),
            ...(international && trackingNumber ? [['رقم التتبع', trackingNumber]] : []),
            ...(!international ? [['الدولة', countryName], ['المدينة', city], ['العنوان', address]] : []),
          ] : []),
        ]} />
        {!mine && international && <>
          <h3>وجهة الشحن</h3>
          <Details rows={[[ 'بلد الوجهة', countryName ], ['مدينة الوجهة', city], ['عنوان الشحن', address]]} />
        </>}
        <h3>{mine ? 'عناصري في الطلب' : 'عناصر الطلب'}</h3>
        <OrderLines lines={row.items ?? row.lines} lookupOwnBoxes={mine} />
        {!mine && row.status && !terminal && <div className="actions">
          {international && (!walletPaid || row.status === 'PENDING') &&
            <p className="muted">{walletPaid
              ? 'تم الدفع من المحفظة. بانتظار تحديث حالة الطلب من الخادم.'
              : 'بانتظار تأكيد دفع الطلب من المحفظة.'}</p>}
          {canUpdate && <Button variant="secondary" onClick={() => setAction('status')}>
            {international && nextStatus === 'SHIPPED' ? 'تحديث الحالة والشحن' : 'تحديث الحالة'}
          </Button>}
          {(row.status === 'SHIPPED' && (!international || walletPaid)) &&
            <Button variant="secondary" onClick={() => setAction('deliver')}>تأكيد التسليم</Button>}
          {!international && method === 'CARD' && paymentStatus !== 'PAID' &&
            <Button variant="secondary" onClick={() => setAction('payment')}>تسجيل دفعة بطاقة</Button>}
          <Button variant="danger" onClick={() => setAction('cancel')}>إلغاء الطلب</Button>
        </div>}
      </>;
    }}</QueryState>
  </Modal>;
}

export default function OrdersPage({ mine = false }) {
  const [tab, setTab] = useState('normal');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const path = mine ? '/orders/incoming' : '/orders';
  const internationalTab = tab === 'international';
  const statusOptions = mine || internationalTab ? orderStatuses : orderStatuses.filter(([status]) => status !== 'SHIPPED');
  const columns = [
    column('رقم الطلب', 'id'),
    ...(!mine ? [column('العميل', row => row.customer?.fullName ?? row.user?.fullName)] : []),
    column('الحالة', row => labelOf(statuses, row.status)),
    column('التاريخ', row => dateOf(row.createdAt)),
    column('الإجراءات', row => <Button variant="secondary" onClick={() => setSelectedOrder(row)}>التفاصيل</Button>),
  ];
  return <>
    <PageHeader title={mine ? 'الطلبات الواردة' : 'الطلبات'} />
    {!mine && <div className="tabs">
      <button className={tab === 'normal' ? 'button' : 'button secondary'} aria-pressed={tab === 'normal'} onClick={() => setTab('normal')}>الطلبات العادية</button>
      <button className={internationalTab ? 'button' : 'button secondary'} aria-pressed={internationalTab} onClick={() => setTab('international')}>طلبات الشحن الدولي</button>
      <button className={tab === 'special' ? 'button' : 'button secondary'} aria-pressed={tab === 'special'} onClick={() => setTab('special')}>طلبات المناسبات</button>
    </div>}
    {tab === 'special' ? <SpecialOrders /> : <ResourceList key={tab} path={path} columns={columns}
      partitionRows={mine ? undefined : row => getOrderShipping(row).international === internationalTab}
      filters={[{ key: 'status', label: 'الحالة', options: statusOptions }]} />}
    {selectedOrder && <OrderDetails order={selectedOrder} path={path} mine={mine} onClose={() => setSelectedOrder(null)} />}
  </>;
}
