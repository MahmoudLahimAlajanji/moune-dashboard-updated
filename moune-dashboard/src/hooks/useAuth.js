import { useSyncExternalStore } from 'react';
import { getSession, subscribeSession } from '../api/axiosInstance';

export function useSession() {
  return useSyncExternalStore(subscribeSession, getSession);
}
