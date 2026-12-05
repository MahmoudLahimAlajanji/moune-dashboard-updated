import { getOrderPayment, getOrderShipping, nextOrderStatus } from '../orderDetails';
import { updateOrderApi } from '../../../api/ordersApi';
import InputField from '../../../components/ui/InputField';
import { ConfirmAction, SaveModal } from '../../../components/ui/Resource';
import { labelOf, statuses } from '../../../components/ui/labels';

const paths = ['/orders', '/admin/stats'];

export default function OrderForm({ row, onClose, action }) {
  const status = nextOrderStatus(row.status);
  const { method } = getOrderPayment(row);
  const { international, carrier, trackingNumber } = getOrderShipping(row);
  if (action === 'cancel') return <ConfirmAction title="إلغاء الطلب" onClose={onClose} paths={paths}
    action={() => updateOrderApi(row.id, 'cancel')} />;

  if (action === 'deliver') return <SaveModal title="تأكيد التسليم" onClose={onClose} paths={paths}
    onSave={form => updateOrderApi(row.id, 'deliver', method === 'CASH_ON_DELIVERY' ?
      { paymentReceived: form.has('paymentReceived') } : {})}>
    {method === 'CASH_ON_DELIVERY' ?
      <label className="check"><input name="paymentReceived" type="checkbox" /> تم استلام الدفع النقدي</label> :
      <p>أكّدي تسليم الطلب للزبون.</p>}
  </SaveModal>;

  if (action === 'payment') return <SaveModal title="تسجيل دفعة بطاقة" onClose={onClose} paths={paths}
    onSave={form => {
      const providerRef = form.get('providerRef').trim();
      if (!providerRef) throw new Error('أدخلي مرجع عملية الدفع.');
      return updateOrderApi(row.id, 'payment', { providerRef });
    }}>
    <InputField name="providerRef" label="مرجع عملية الدفع" required />
  </SaveModal>;

  if (!status) return null;

  return <SaveModal title="تحديث حالة الطلب" onClose={onClose} paths={paths} label="تأكيد التحديث"
    onSave={form => updateOrderApi(row.id, 'status', {
      status, carrier: form.get('carrier')?.trim() || undefined,
      trackingNumber: form.get('trackingNumber')?.trim() || undefined,
    })}>
    <p>الحالة الحالية <strong>{labelOf(statuses, row.status)}</strong></p>
    <p>الحالة التالية <strong>{labelOf(statuses, status)}</strong></p>
    {status === 'PAID' && <p className="muted">أكّدي التحديث بعد التحقق من استلام الدفعة.</p>}
    {international && status === 'SHIPPED' && <>
      <InputField label="شركة الشحن" name="carrier" defaultValue={carrier} maxLength={120} />
      <InputField label="رقم التتبع" name="trackingNumber" defaultValue={trackingNumber} maxLength={120} />
    </>}
  </SaveModal>;
}
