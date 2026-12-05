import { send } from './dashboardApi';

export const updateOrderApi = (id, action, fields) => send('patch', `/orders/${id}/${action}`, fields);
export const decideSpecialOrderApi = (id, fields) => send('patch', `/special-orders/${id}/status`, fields);
