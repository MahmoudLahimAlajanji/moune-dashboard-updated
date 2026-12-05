import { saveProductApi } from '../api/productsApi';
import { useSave } from './useDashboardData';

export function useSaveProduct(prepare) {
  return useSave(['/items', '/admin/stats'], form => saveProductApi(prepare(form)));
}
