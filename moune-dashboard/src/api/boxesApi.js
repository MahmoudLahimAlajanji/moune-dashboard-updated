import { send } from './dashboardApi';

export function saveBoxApi({ id, fields, file }) {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => {
    body.set(name, name === 'items' ? JSON.stringify(value) : String(value));
  });
  if (file?.size) body.set('file', file);
  return send(id ? 'patch' : 'post', id ? `/boxes/${id}` : '/boxes', body);
}

export const deleteBoxApi = id => send('delete', `/boxes/${id}`);
