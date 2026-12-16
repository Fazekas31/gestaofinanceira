import { formatCurrency } from '../lib/formatters';
import type { TopExpenseCategory } from '../types/dashboard';

interface TopExpensesCardProps {
  categories: TopExpenseCategory[];
  totalExpense: number;
}

export function TopExpensesCard({
  categories,
  totalExpense,
}: TopExpensesCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        Top 3 categorias com maior volume de saídas
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Distribuição das despesas no período selecionado.
      </p>

      {categories.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">
          Nenhuma despesa registrada neste período.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {categories.map((item, index) => {
            const percentage =
              totalExpense > 0
                ? Math.min(100, Math.round((item.total / totalExpense) * 100))
                : 0;
            return (
              <li key={item.categoryId} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">
                    {index + 1}. {item.categoryName}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.total)} ({percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-900"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
