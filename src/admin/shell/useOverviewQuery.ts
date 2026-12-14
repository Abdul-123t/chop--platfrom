import { adminOpsApi } from '../../services/api/adminOps';
import { useAdminQuery } from '../hooks/useAdminQuery';

function loadOverview(token: string, signal: AbortSignal) {
  return adminOpsApi.overview(token, signal).then((result) => result.overview);
}

export function useOverviewQuery() {
  return useAdminQuery(loadOverview, 'overview');
}

export type OverviewQuery = ReturnType<typeof useOverviewQuery>;
