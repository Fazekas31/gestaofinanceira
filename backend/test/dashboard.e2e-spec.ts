import request from 'supertest';
import { App } from 'supertest/types';
import { registerAndLogin, TestAuthSession } from './helpers/auth-helper';
import {
  createTestApp,
  TestContext,
  truncateAllTables,
} from './helpers/test-app';

describe('Dashboard (e2e)', () => {
  let ctx: TestContext;
  let userA: TestAuthSession;
  let userB: TestAuthSession;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(async () => {
    await truncateAllTables(ctx.prisma);
    const server = ctx.app.getHttpServer() as App;
    userA = await registerAndLogin(server, {
      name: 'User A',
      email: 'usera@tecksolucoes.com.br',
    });
    userB = await registerAndLogin(server, {
      name: 'User B',
      email: 'userb@tecksolucoes.com.br',
    });
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  async function createCategory(token: string, name: string): Promise<string> {
    const res = await request(ctx.app.getHttpServer() as App)
      .post('/categories')
      .set('Authorization', `Bearer ${token}`)
      .send({ name })
      .expect(201);
    return res.body.data.id as string;
  }

  async function createTx(
    token: string,
    payload: {
      description: string;
      amount: number;
      categoryId: string;
      date: string;
      type: 'INCOME' | 'EXPENSE';
    },
  ): Promise<void> {
    await request(ctx.app.getHttpServer() as App)
      .post('/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)
      .expect(201);
  }

  it('returns zeroed metrics for a user with no transactions', async () => {
    const res = await request(ctx.app.getHttpServer() as App)
      .get('/dashboard')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(res.body.data).toEqual({
      balance: 0,
      totalIncome: 0,
      totalExpense: 0,
      topExpenseCategories: [],
    });
  });

  it('aggregates balance, totals, top 3 expense categories, period filter, and user isolation', async () => {
    const server = ctx.app.getHttpServer() as App;

    const catIncome = await createCategory(userA.accessToken, 'Receita de Cliente');
    const catFornecedor = await createCategory(userA.accessToken, 'Fornecedor');
    const catAlim = await createCategory(userA.accessToken, 'Alimentação');
    const catTransp = await createCategory(userA.accessToken, 'Transporte');
    const catOutros = await createCategory(userA.accessToken, 'Escritório');
    const catUserB = await createCategory(userB.accessToken, 'Pessoal B');

    await createTx(userA.accessToken, {
      description: 'Contrato Novembro',
      amount: 3000,
      categoryId: catIncome,
      date: '2026-11-20',
      type: 'INCOME',
    });
    await createTx(userA.accessToken, {
      description: 'Despesa Novembro',
      amount: 1000,
      categoryId: catOutros,
      date: '2026-11-25',
      type: 'EXPENSE',
    });

    await createTx(userA.accessToken, {
      description: 'Contrato Dezembro',
      amount: 10000,
      categoryId: catIncome,
      date: '2026-12-02',
      type: 'INCOME',
    });
    await createTx(userA.accessToken, {
      description: 'Servidor Cloud',
      amount: 2500.5,
      categoryId: catFornecedor,
      date: '2026-12-05',
      type: 'EXPENSE',
    });
    await createTx(userA.accessToken, {
      description: 'Almoços',
      amount: 900,
      categoryId: catAlim,
      date: '2026-12-08',
      type: 'EXPENSE',
    });
    await createTx(userA.accessToken, {
      description: 'Passagens',
      amount: 600,
      categoryId: catTransp,
      date: '2026-12-10',
      type: 'EXPENSE',
    });
    await createTx(userA.accessToken, {
      description: 'Papelaria',
      amount: 150,
      categoryId: catOutros,
      date: '2026-12-12',
      type: 'EXPENSE',
    });

    // User B noise that must not leak into User A dashboard
    await createTx(userB.accessToken, {
      description: 'Gasto User B',
      amount: 99999,
      categoryId: catUserB,
      date: '2026-12-10',
      type: 'EXPENSE',
    });

    const overall = await request(server)
      .get('/dashboard')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(overall.body.data).toEqual({
      totalIncome: 13000,
      totalExpense: 5150.5,
      balance: 7849.5,
      topExpenseCategories: [
        { categoryId: catFornecedor, categoryName: 'Fornecedor', total: 2500.5 },
        { categoryId: catOutros, categoryName: 'Escritório', total: 1150 },
        { categoryId: catAlim, categoryName: 'Alimentação', total: 900 },
      ],
    });

    const decemberOnly = await request(server)
      .get('/dashboard?startDate=2026-12-01&endDate=2026-12-31')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(decemberOnly.body.data).toEqual({
      totalIncome: 10000,
      totalExpense: 4150.5,
      balance: 5849.5,
      topExpenseCategories: [
        { categoryId: catFornecedor, categoryName: 'Fornecedor', total: 2500.5 },
        { categoryId: catAlim, categoryName: 'Alimentação', total: 900 },
        { categoryId: catTransp, categoryName: 'Transporte', total: 600 },
      ],
    });
  });
});
