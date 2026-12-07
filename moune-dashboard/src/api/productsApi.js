import { send } from './dashboardApi';

export function saveProductApi({ id, fields, file }) {
  const body = new FormData();

  Object.entries(fields).forEach(([name, value]) => {
    body.set(name, String(value));
  });

  if (!id) body.set('season', 'ALL_YEAR');

  if (file?.size) body.set('file', file);

  body.delete('size');
  return send(id ? 'patch' : 'post', id ? `/items/${id}` : '/items', body);
}

export const deleteProductApi = id => send('delete', `/items/${id}`);