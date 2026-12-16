import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '../api/dashboard';
import { sanitizePeriodFilters } from '../lib/formatters';
import type { DashboardFilters } from '../types/dashboard';

export const DASHBOARD_QUERY_KEY = ['dashboard'] as const;

export function useDashboard(filters: DashboardFilters) {
  const sanitized = sanitizePeriodFilters(filters.startDate, filters.endDate);

  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, sanitized],
    queryFn: () => getDashboardSummary(sanitized),
  });
}
