import type { Category } from '../types/category';
import type {
  ListTransactionsFilters,
  TransactionType,
} from '../types/transaction';

interface TransactionFiltersProps {
  filters: ListTransactionsFilters;
  categories: Category[];
  onChange: (next: Partial<ListTransactionsFilters>) => void;
  onReset: () => void;
}

export function TransactionFilters({
  filters,
  categories,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label
          htmlFor="filter-type"
          className="block text-xs font-medium text-slate-600"
        >
          Tipo
        </label>
        <select
          id="filter-type"
          value={filters.type ?? ''}
          onChange={(e) =>
            onChange({
              type: (e.target.value || undefined) as TransactionType | undefined,
              page: 1,
            })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        >
          <option value="">Todos</option>
          <option value="INCOME">Entrada</option>
          <option value="EXPENSE">Saída</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-category"
          className="block text-xs font-medium text-slate-600"
        >
          Categoria
        </label>
        <select
          id="filter-category"
          value={filters.categoryId ?? ''}
          onChange={(e) =>
            onChange({ categoryId: e.target.value || undefined, page: 1 })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        >
          <option value="">Todas</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-start-date"
          className="block text-xs font-medium text-slate-600"
        >
          Data inicial
        </label>
        <input
          id="filter-start-date"
          type="date"
          value={filters.startDate ?? ''}
          onChange={(e) =>
            onChange({ startDate: e.target.value || undefined, page: 1 })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="filter-end-date"
          className="block text-xs font-medium text-slate-600"
        >
          Data final
        </label>
        <input
          id="filter-end-date"
          type="date"
          value={filters.endDate ?? ''}
          onChange={(e) =>
            onChange({ endDate: e.target.value || undefined, page: 1 })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        />
      </div>

      <div className="flex items-end">
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Limpar filtros
        </button>
      </div>
    </div>
  );
}
