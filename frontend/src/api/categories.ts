import { api } from '../lib/api';
import type { ApiResponse } from '../types/api';
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../types/category';

export async function listCategories(): Promise<Category[]> {
  const response = await api.get<ApiResponse<Category[]>>('/categories');
  return response.data.data;
}

export async function createCategory(
  payload: CreateCategoryPayload,
): Promise<Category> {
  const response = await api.post<ApiResponse<Category>>('/categories', payload);
  return response.data.data;
}

export async function updateCategory(
  id: string,
  payload: UpdateCategoryPayload,
): Promise<Category> {
  const response = await api.patch<ApiResponse<Category>>(
    `/categories/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteCategory(id: string): Promise<Category> {
  const response = await api.delete<ApiResponse<Category>>(`/categories/${id}`);
  return response.data.data;
}
