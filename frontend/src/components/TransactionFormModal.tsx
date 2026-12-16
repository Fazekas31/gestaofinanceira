import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toDateInputValue } from '../lib/formatters';
import type { Category } from '../types/category';
import type {
  CreateTransactionPayload,
  Transaction,
  TransactionType,
} from '../types/transaction';
import { Modal } from './Modal';

interface TransactionFormModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  categories: Category[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTransactionPayload) => Promise<void>;
}

function todayLocalDateInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function TransactionFormModal({
  isOpen,
  editingTransaction,
  categories,
  isSubmitting,
  onClose,
  onSubmit,
}: TransactionFormModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(todayLocalDateInput());
  const [type, setType] = useState<TransactionType>('EXPENSE');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setDescription(editingTransaction.description);
      setAmount(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setDate(toDateInputValue(editingTransaction.date));
      setType(editingTransaction.type);
    } else {
      setDescription('');
      setAmount('');
      setCategoryId(categories[0]?.id ?? '');
      setDate(todayLocalDateInput());
      setType('EXPENSE');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingTransaction, isOpen]);

  useEffect(() => {
    if (isOpen && !editingTransaction && !categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [isOpen, editingTransaction, categoryId, categories]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit({ description: description.trim(), amount: Number(amount), categoryId, date, type });
  };

  return (
    <Modal isOpen={isOpen} title={editingTransaction ? 'Editar transação' : 'Nova transação'} onClose={onClose}>
      {categories.length === 0 ? (
        <div className="mt-4 space-y-4 text-sm text-slate-600">
          <p>Você precisa cadastrar pelo menos uma categoria antes de registrar transações.</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700">
              Fechar
            </button>
            <Link to="/categories" onClick={onClose} className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white">
              Ir para Categorias
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="tx-description" className="block text-sm font-medium text-slate-700">Descrição</label>
            <input id="tx-description" type="text" required maxLength={160} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-amount" className="block text-sm font-medium text-slate-700">Valor (R$)</label>
              <input id="tx-amount" type="number" required min="0.01" max="9999999999.99" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="tx-type" className="block text-sm font-medium text-slate-700">Tipo</label>
              <select id="tx-type" value={type} onChange={(e) => setType(e.target.value as TransactionType)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="EXPENSE">Saída</option>
                <option value="INCOME">Entrada</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-category" className="block text-sm font-medium text-slate-700">Categoria</label>
              <select id="tx-category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="tx-date" className="block text-sm font-medium text-slate-700">Data</label>
              <input id="tx-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
              {isSubmitting ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
