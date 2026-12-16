import request from 'supertest';
import { App } from 'supertest/types';
import { registerAndLogin, TestAuthSession } from './helpers/auth-helper';
import {
  createTestApp,
  TestContext,
  truncateAllTables,
} from './helpers/test-app';

describe('Transactions (e2e)', () => {
  let ctx: TestContext;
  let userA: TestAuthSession;
  let userB: TestAuthSession;
  let foodCatId: string;
  let clientCatId: string;
  let userBCatId: string;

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

    const foodRes = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Alimentação' })
      .expect(201);
    foodCatId = foodRes.body.data.id;

    const clientRes = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Receita de Cliente' })
      .expect(201);
    clientCatId = clientRes.body.data.id;

    const bCatRes = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ name: 'Transporte' })
      .expect(201);
    userBCatId = bCatRes.body.data.id;
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('creates transactions with numeric amount and validates ownership and DTO constraints', async () => {
    const server = ctx.app.getHttpServer() as App;

    const created = await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Almoço executivo',
        amount: 85.5,
        categoryId: foodCatId,
        date: '2026-12-10T12:00:00.000Z',
        type: 'EXPENSE',
      })
      .expect(201);

    expect(created.body.data).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        description: 'Almoço executivo',
        amount: 85.5,
        type: 'EXPENSE',
        categoryId: foodCatId,
        category: { id: foodCatId, name: 'Alimentação' },
      }),
    );

    await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Categoria de outro usuário',
        amount: 50,
        categoryId: userBCatId,
        date: '2026-12-10',
        type: 'EXPENSE',
      })
      .expect(404);

    await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Valor inválido',
        amount: -10,
        categoryId: foodCatId,
        date: '2026-12-10',
        type: 'INVALID',
      })
      .expect(400);

    await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Overflow',
        amount: 99999999999,
        categoryId: foodCatId,
        date: '2026-12-10',
        type: 'EXPENSE',
      })
      .expect(400);

    await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Data inválida no calendário',
        amount: 50,
        categoryId: foodCatId,
        date: '2026-02-31',
        type: 'EXPENSE',
      })
      .expect(400);

    await request(server)
      .get('/transactions?startDate=2026-12-20&endDate=2026-12-01')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(400);
  });

  it('paginates and filters transactions by type, categoryId, and inclusive period', async () => {
    const server = ctx.app.getHttpServer() as App;

    const items = [
      {
        description: 'Projeto Alpha',
        amount: 5000,
        categoryId: clientCatId,
        date: '2026-12-01',
        type: 'INCOME',
      },
      {
        description: 'Café equipe',
        amount: 45,
        categoryId: foodCatId,
        date: '2026-12-05',
        type: 'EXPENSE',
      },
      {
        description: 'Jantar cliente',
        amount: 210,
        categoryId: foodCatId,
        date: '2026-12-10',
        type: 'EXPENSE',
      },
      {
        description: 'Projeto Beta',
        amount: 3200,
        categoryId: clientCatId,
        date: '2026-12-15',
        type: 'INCOME',
      },
    ];

    for (const item of items) {
      await request(server)
        .post('/transactions')
        .set('Authorization', `Bearer ${userA.accessToken}`)
        .send(item)
        .expect(201);
    }

    const page1 = await request(server)
      .get('/transactions?page=1&limit=2')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(page1.body.meta).toEqual({
      total: 4,
      page: 1,
      limit: 2,
      totalPages: 2,
    });
    expect(page1.body.data.map((t: { description: string }) => t.description)).toEqual([
      'Projeto Beta',
      'Jantar cliente',
    ]);

    const filtered = await request(server)
      .get(
        `/transactions?type=EXPENSE&categoryId=${foodCatId}&startDate=2026-12-06&endDate=2026-12-10`,
      )
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(filtered.body.meta.total).toBe(1);
    expect(filtered.body.data[0].description).toBe('Jantar cliente');
  });

  it('updates and deletes own transactions while isolating from other users', async () => {
    const server = ctx.app.getHttpServer() as App;

    const created = await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Almoço',
        amount: 60,
        categoryId: foodCatId,
        date: '2026-12-12',
        type: 'EXPENSE',
      })
      .expect(201);

    const txId = created.body.data.id as string;

    await request(server)
      .patch(`/transactions/${txId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ description: 'Invadido' })
      .expect(404);

    await request(server)
      .delete(`/transactions/${txId}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);

    const updated = await request(server)
      .patch(`/transactions/${txId}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ description: 'Almoço corrigido', amount: 72.25 })
      .expect(200);

    expect(updated.body.data.description).toBe('Almoço corrigido');
    expect(updated.body.data.amount).toBe(72.25);

    await request(server)
      .delete(`/transactions/${txId}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    const afterDelete = await request(server)
      .get('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);
    expect(afterDelete.body.data).toEqual([]);
  });

  it('returns 409 Conflict when deleting a category that has linked transactions', async () => {
    const server = ctx.app.getHttpServer() as App;

    await request(server)
      .post('/transactions')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({
        description: 'Lanche',
        amount: 25,
        categoryId: foodCatId,
        date: '2026-12-12',
        type: 'EXPENSE',
      })
      .expect(201);

    await request(server)
      .delete(`/categories/${foodCatId}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(409);
  });
});
