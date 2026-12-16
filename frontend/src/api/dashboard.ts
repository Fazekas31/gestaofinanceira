import { api } from '../lib/api';
import type { ApiResponse } from '../types/api';
import type { DashboardFilters, DashboardSummary } from '../types/dashboard';

export async function getDashboardSummary(
  filters: DashboardFilters,
): Promise<DashboardSummary> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== '',
    ),
  );
  const response = await api.get<ApiResponse<DashboardSummary>>('/dashboard', {
    params,
  });
  return response.data.data;
}
