import { send, upload } from './dashboardApi';

export const createGrandmaApi = data => send('post', '/users/grandmas', data);
export const updateGrandmaApi = (id, data) => send('patch', `/users/grandmas/${id}`, data);
export const uploadGrandmaAvatarApi = (id, file) => upload(`/users/grandmas/${id}/avatar`, file);
export const updateAccountStatusApi = ({ id, isActive }) => send('patch', `/users/${id}/${isActive ? 'ban' : 'unban'}`);

export const createGrandmaOfMonthApi = data => send('post', '/grandma-of-month', data);
