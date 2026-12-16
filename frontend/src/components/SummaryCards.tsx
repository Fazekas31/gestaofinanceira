import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react';
import { formatCurrency } from '../lib/formatters';
import type { DashboardSummary } from '../types/dashboard';

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const balancePositive = summary.balance >= 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between text-sm font-medium text-slate-600">
          <span>Saldo atual</span>
          <Wallet className="h-5 w-5 text-slate-500" />
        </div>
        <p
          className={`mt-2 text-2xl font-bold ${
            balancePositive ? 'text-slate-900' : 'text-rose-700'
          }`}
        >
          {formatCurrency(summary.balance)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between text-sm font-medium text-slate-600">
          <span>Total de entradas</span>
          <ArrowUpCircle className="h-5 w-5 text-emerald-600" />
        </div>
        <p className="mt-2 text-2xl font-bold text-emerald-700">
          {formatCurrency(summary.totalIncome)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between text-sm font-medium text-slate-600">
          <span>Total de saídas</span>
          <ArrowDownCircle className="h-5 w-5 text-rose-600" />
        </div>
        <p className="mt-2 text-2xl font-bold text-rose-700">
          {formatCurrency(summary.totalExpense)}
        </p>
      </div>
    </div>
  );
}
