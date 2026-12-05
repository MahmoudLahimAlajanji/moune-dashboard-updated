import { upload } from './dashboardApi';

export const uploadVoiceMessageApi = (file, fields) => upload('/voice-messages', file, fields);
