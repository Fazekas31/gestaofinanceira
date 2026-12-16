export interface TopExpenseCategory {
  categoryId: string;
  categoryName: string;
  total: number;
}

export interface DashboardSummary {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  topExpenseCategories: TopExpenseCategory[];
}

export interface DashboardFilters {
  startDate?: string;
  endDate?: string;
}
