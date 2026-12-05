import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import { Details, PageHeader, ResourceList } from '../../../components/ui/Resource';
import { column, dateOf, labelOf, plans, statuses } from '../../../components/ui/labels';
import OrderLines from '../../orders/components/OrderLines';

const subscriptionStatuses = [
  ['ACTIVE', 'نشط'], ['EXPIRED', 'منتهي'],
];
const subscriptionPlans = plans.filter(([key]) => key === 'WEEKLY' || key === 'MONTHLY');
const subscriber = row => row.customer?.fullName ?? row.user?.fullName;
const subscriptionStatus = status => status === 'PENDING' ? 'بانتظار التأكيد'
  : status === 'COMPLETED' ? 'منتهي' : labelOf(statuses, status);

export default function SubscriptionsPage() {
  const [selected, setSelected] = useState(null);
  const columns = [
    column('رقم الاشتراك', 'id'), column('المشترك', subscriber),
    column('الخطة', row => labelOf(plans, row.planType)),
    column('الحالة', row => subscriptionStatus(row.status)),
    column('البداية', row => dateOf(row.startDate)),
    column('الإجراءات', row => <Button variant="secondary" onClick={() => setSelected(row)}>التفاصيل</Button>),
  ];

  return <>
    <PageHeader title="الاشتراكات" />
    <ResourceList path="/admin/subscriptions" columns={columns} filters={[
      { key: 'status', label: 'الحالة', options: subscriptionStatuses },
      { key: 'planType', label: 'الخطة', options: subscriptionPlans },
    ]} />
    {selected && <Modal title={`اشتراك رقم ${selected.id}`} onClose={() => setSelected(null)}>
      <Details rows={[
        ['المشترك', subscriber(selected)], ['الخطة', labelOf(plans, selected.planType)],
        ['الحالة', subscriptionStatus(selected.status)], ['البداية', dateOf(selected.startDate)],
        ['النهاية', dateOf(selected.endDate)], ['السعر', selected.price ?? selected.totalPrice],
      ]} />
      {Array.isArray(selected.days) ? <>
        <h3>جدول الاشتراك</h3>
        {selected.days.length ? selected.days.map(day => <section key={day.id ?? day.date} className="mt-3">
          <h4>{dateOf(day.date)}</h4>
          <OrderLines lines={(day.items ?? day.lines)?.map(line => ({
            ...line, unitPrice: line.unitPrice ?? line.price,
          }))} />
        </section>) : <p className="muted">جدول الاشتراك فارغ.</p>}
      </> : <>
        <h3>محتويات الاشتراك</h3>
        {Array.isArray(selected.items ?? selected.lines)
          ? <OrderLines lines={selected.items ?? selected.lines} />
          : <p className="muted">قائمة اشتراكات الأدمن لا تتضمن جدول الوجبات لهذا الاشتراك.</p>}
      </>}
    </Modal>}
  </>;
}
