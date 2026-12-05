export const seasons = Object.entries({
  ALL_YEAR: 'طوال السنة', SPRING: 'الربيع', SUMMER: 'الصيف',
  AUTUMN: 'الخريف', WINTER: 'الشتاء', EID: 'العيد',
});
export const sizes = [['SMALL', 'صغير'], ['MEDIUM', 'متوسط'], ['LARGE', 'كبير']];
export const statuses = Object.entries({
  PENDING: 'قيد الانتظار', PAID: 'مدفوع', PREPARING: 'قيد التحضير',
  SHIPPED: 'تم الشحن', DELIVERED: 'تم التسليم', CANCELLED: 'ملغى',
  ACTIVE: 'نشط', PAUSED: 'متوقف مؤقتاً', EXPIRED: 'منتهي',
  QUOTED: 'تم التسعير', REJECTED: 'مرفوض', ACCEPTED: 'مقبول',
});
export const orderTypes = [['NORMAL', 'عادي'], ['SPECIAL', 'خاص'], ['SUBSCRIPTION', 'اشتراك']];
export const plans = [['WEEKLY', 'أسبوعي'], ['MONTHLY', 'شهري'], ['QUARTERLY', 'ربع سنوي']];
export const paymentMethods = [['CASH_ON_DELIVERY', 'عند الاستلام'], ['WALLET', 'المحفظة'], ['CARD', 'بطاقة']];
export const labelOf = (options, value) => options.find(([key]) => key === value)?.[1] ?? value;
export const dateOf = value => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? undefined : date.toLocaleDateString('ar-SY', { timeZone: 'Asia/Damascus' });
};
export const column = (header, field) => ({ header, accessor: typeof field === 'function' ? field : row => row[field] });
