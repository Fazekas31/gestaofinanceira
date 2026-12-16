import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../api/categories';
import { useToast } from '../contexts/ToastContext';
import { extractApiErrorMessage } from '../lib/api';
import type {
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../types/category';

export const CATEGORIES_QUERY_KEY = ['categories'] as const;

export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: listCategories,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) => createCategory(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      showToast('Categoria criada com sucesso.');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Erro ao criar categoria.'), 'error');
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCategoryPayload;
    }) => updateCategory(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['transactions'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      showToast('Categoria atualizada com sucesso.');
    },
    onError: (err) => {
      showToast(
        extractApiErrorMessage(err, 'Erro ao atualizar categoria.'),
        'error',
      );
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      showToast('Categoria excluída com sucesso.');
    },
    onError: (err) => {
      showToast(extractApiErrorMessage(err, 'Erro ao excluir categoria.'), 'error');
    },
  });
}
