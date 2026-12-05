import { send, upload } from './dashboardApi';

export const updateProfileApi = fields => send('patch', '/users/me/profile', fields);
export const uploadProfileAvatarApi = file => upload('/users/me/profile/avatar', file);
