import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { allPages, get, list } from '../api/dashboardApi';

export const useRecord = (path, params) => useQuery({
  queryKey: ['api', path, 'record', params],
  queryFn: ({ signal }) => get(path, params, signal),
  enabled: Boolean(path),
});

export const usePage = (path, params, enabled = true) => useQuery({
  queryKey: ['api', path, 'page', params],
  queryFn: ({ signal }) => list(path, params, signal),
  enabled,
});

export const useOptions = (path, params, enabled = true) => useQuery({
  queryKey: ['api', path, 'options', params],
  queryFn: ({ signal }) => allPages(path, params, signal),
  enabled,
});

export function useSave(paths, save = action => action()) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: save,
    onSuccess: () => Promise.all(paths.map(path => client.invalidateQueries({
      predicate: ({ queryKey }) => queryKey[0] === 'api' &&
        (queryKey[1] === path || queryKey[1]?.startsWith(path + '/')),
    }))),
  });
}
