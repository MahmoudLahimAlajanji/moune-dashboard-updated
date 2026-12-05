export function getOrderPayment(row) {
  return {
    method: row.paymentMethod || row.payment?.method || row.payment?.paymentMethod,
    status: row.paymentStatus || row.payment?.status || row.payment?.paymentStatus,
  };
}

export function getOrderShipping(row) {
  const country = row.delivery?.shipToCountry || row.shipping?.shipToCountry ||
    row.shipToCountry || row.address?.country;
  const code = String(country ?? '').trim().toUpperCase();
  return {
    international: /^[A-Z]{2}$/.test(code) && code !== 'SY' && code !== 'ZZ',
    carrier: row.delivery?.carrier || row.shipping?.carrier || row.carrier,
    trackingNumber: row.delivery?.trackingNumber || row.shipping?.trackingNumber || row.trackingNumber,
  };
}

const nextOrderStatuses = new Map([
  ['PENDING', 'PAID'],
  ['PAID', 'PREPARING'],
  ['PREPARING', 'SHIPPED'],
]);

export const nextOrderStatus = status => nextOrderStatuses.get(status);
