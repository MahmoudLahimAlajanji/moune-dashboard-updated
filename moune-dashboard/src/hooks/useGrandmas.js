import { createGrandmaApi } from '../api/grandmasApi';
import { useSave } from './useDashboardData';

export function useCreateGrandma(prepare) {
  return useSave(['/users', '/grandmas', '/admin/stats'], form => createGrandmaApi(prepare(form)));
}
