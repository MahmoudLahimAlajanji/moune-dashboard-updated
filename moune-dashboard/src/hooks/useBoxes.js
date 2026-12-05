import { saveBoxApi } from '../api/boxesApi';
import { useSave } from './useDashboardData';

export function useSaveBox(prepare) {
  return useSave(['/boxes', '/admin/stats'], form => saveBoxApi(prepare(form)));
}
