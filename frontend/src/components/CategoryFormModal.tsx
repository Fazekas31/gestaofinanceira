import { useEffect, useState, type FormEvent } from 'react';
import type { Category, CreateCategoryPayload } from '../types/category';
import { Modal } from './Modal';

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateCategoryPayload) => Promise<void>;
}

export function CategoryFormModal({
  isOpen,
  editingCategory,
  isSubmitting,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    setName(editingCategory?.name ?? '');
    setDescription(editingCategory?.description ?? '');
  }, [editingCategory, isOpen]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedDescription = description.trim();
    await onSubmit({
      name: name.trim(),
      ...(editingCategory || trimmedDescription
        ? { description: trimmedDescription }
        : {}),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={editingCategory ? 'Editar categoria' : 'Nova categoria'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="category-name"
            className="block text-sm font-medium text-slate-700"
          >
            Nome
          </label>
          <input
            id="category-name"
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Alimentação, Fornecedor"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="category-description"
            className="block text-sm font-medium text-slate-700"
          >
            Descrição (opcional)
          </label>
          <textarea
            id="category-description"
            rows={3}
            maxLength={255}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detalhes sobre esta categoria"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
