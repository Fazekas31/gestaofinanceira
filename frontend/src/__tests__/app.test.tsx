import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import { ONBOARDING_STORAGE_KEY } from '../hooks/useOnboardingTour';
import { api, AUTH_TOKEN_KEY } from '../lib/api';

function renderWithProviders(initialRoute: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Frontend UI Seams', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('displays API error message when login fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'post').mockRejectedValueOnce(
      new Error('E-mail ou senha inválidos.'),
    );

    renderWithProviders('/login');

    await user.type(screen.getByLabelText(/e-mail/i), 'ana@teck.com.br');
    await user.type(screen.getByLabelText(/senha/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('E-mail ou senha inválidos.');
  });

  it('renders dashboard metrics strictly from API payload and forwards period filters', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-token');
    localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    const getSpy = vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/auth/me') {
        return {
          data: {
            data: {
              id: 'u1',
              name: 'Ana Silva',
              email: 'ana@teck.com.br',
              createdAt: '2026-12-01T00:00:00.000Z',
            },
          },
        };
      }
      if (url === '/categories') {
        return { data: { data: [] } };
      }
      if (url === '/dashboard') {
        return {
          data: {
            data: {
              balance: 4200,
              totalIncome: 6000,
              totalExpense: 1800,
              topExpenseCategories: [
                { categoryId: 'c1', categoryName: 'Fornecedor', total: 1200 },
                { categoryId: 'c2', categoryName: 'Alimentação', total: 600 },
              ],
            },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    renderWithProviders('/dashboard');

    expect(await screen.findByText(/R\$\s*4\.200,00/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*6\.000,00/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*1\.800,00/)).toBeInTheDocument();
    expect(screen.getByText(/1\. Fornecedor/)).toBeInTheDocument();
    expect(screen.getByText(/2\. Alimentação/)).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/data inicial/i), '2026-12-01');

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledWith('/dashboard', {
        params: { startDate: '2026-12-01' },
      });
    });
  });

  it('renders transactions list and requests filtered data when type changes', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-token');
    localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    const getSpy = vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/auth/me') {
        return {
          data: {
            data: {
              id: 'u1',
              name: 'Ana Silva',
              email: 'ana@teck.com.br',
              createdAt: '2026-12-01T00:00:00.000Z',
            },
          },
        };
      }
      if (url === '/categories') {
        return {
          data: {
            data: [
              {
                id: 'c1',
                name: 'Alimentação',
                description: null,
                userId: 'u1',
                createdAt: '2026-12-01T00:00:00.000Z',
                updatedAt: '2026-12-01T00:00:00.000Z',
              },
            ],
          },
        };
      }
      if (url === '/transactions') {
        return {
          data: {
            data: [
              {
                id: 't1',
                description: 'Almoço equipe',
                amount: 120,
                date: '2026-12-10T00:00:00.000Z',
                type: 'EXPENSE',
                categoryId: 'c1',
                category: { id: 'c1', name: 'Alimentação' },
                userId: 'u1',
                createdAt: '2026-12-10T00:00:00.000Z',
                updatedAt: '2026-12-10T00:00:00.000Z',
              },
            ],
            meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    renderWithProviders('/transactions');

    expect(await screen.findByText('Almoço equipe')).toBeInTheDocument();

    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText(/^tipo$/i), 'EXPENSE');

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledWith('/transactions', {
        params: { page: 1, limit: 10, type: 'EXPENSE' },
      });
    });
  });

  it('shows balloon onboarding tour on first visit and allows skipping and replaying', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-token');
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/auth/me') {
        return {
          data: {
            data: {
              id: 'u1',
              name: 'Ana Silva',
              email: 'ana@teck.com.br',
              createdAt: '2026-12-01T00:00:00.000Z',
            },
          },
        };
      }
      if (url === '/categories') {
        return { data: { data: [] } };
      }
      if (url === '/dashboard') {
        return {
          data: {
            data: {
              balance: 0,
              totalIncome: 0,
              totalExpense: 0,
              topExpenseCategories: [],
            },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    const user = userEvent.setup();
    renderWithProviders('/dashboard');

    const dialog = await screen.findByRole('dialog', {
      name: /tutorial guiado/i,
    });
    expect(dialog).toHaveTextContent('Passo 1 de 5');

    await user.click(screen.getByRole('button', { name: /próximo/i }));
    expect(dialog).toHaveTextContent('Passo 2 de 5');

    await user.click(screen.getByRole('button', { name: /pular/i }));
    expect(
      screen.queryByRole('dialog', { name: /tutorial guiado/i }),
    ).not.toBeInTheDocument();
    expect(localStorage.getItem(ONBOARDING_STORAGE_KEY)).toBe('1');

    await user.click(screen.getByRole('button', { name: /tutorial/i }));
    expect(
      await screen.findByRole('dialog', { name: /tutorial guiado/i }),
    ).toHaveTextContent('Passo 1 de 5');
  });
});
