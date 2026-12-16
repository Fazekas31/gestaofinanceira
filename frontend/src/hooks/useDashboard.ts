import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '../api/dashboard';
import type { DashboardFilters } from '../types/dashboard';

export const DASHBOARD_QUERY_KEY = ['dashboard'] as const;

export function useDashboard(filters: DashboardFilters) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, filters],
    queryFn: () => getDashboardSummary(filters),
  });
}
