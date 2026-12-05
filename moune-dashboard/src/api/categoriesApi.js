import { send } from './dashboardApi';

export const saveCategoryApi = ({ id, type }) => send(id ? 'patch' : 'post',
  id ? `/categories/${id}` : '/categories', { type });
export const deleteCategoryApi = id => send('delete', `/categories/${id}`);
