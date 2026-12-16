import request from 'supertest';
import { App } from 'supertest/types';
import { registerAndLogin, TestAuthSession } from './helpers/auth-helper';
import {
  createTestApp,
  TestContext,
  truncateAllTables,
} from './helpers/test-app';

describe('Categories (e2e)', () => {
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

  it('rejects unauthenticated requests with 401', async () => {
    await request(ctx.app.getHttpServer() as App)
      .get('/categories')
      .expect(401);
  });

  it('creates, lists sorted by name, reads, updates, and deletes categories for owner', async () => {
    const server = ctx.app.getHttpServer() as App;

    const transpRes = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Transporte', description: 'Deslocamentos' })
      .expect(201);

    const alimRes = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Alimentação' })
      .expect(201);

    const listRes = await request(server)
      .get('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    expect(listRes.body.data).toHaveLength(2);
    expect(listRes.body.data.map((c: { name: string }) => c.name)).toEqual([
      'Alimentação',
      'Transporte',
    ]);

    const getRes = await request(server)
      .get(`/categories/${alimRes.body.data.id}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);
    expect(getRes.body.data.name).toBe('Alimentação');

    const patchRes = await request(server)
      .patch(`/categories/${transpRes.body.data.id}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ description: 'Uber e combustível' })
      .expect(200);
    expect(patchRes.body.data.description).toBe('Uber e combustível');

    const clearedRes = await request(server)
      .patch(`/categories/${transpRes.body.data.id}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ description: '' })
      .expect(200);
    expect(clearedRes.body.data.description).toBeNull();

    await request(server)
      .delete(`/categories/${transpRes.body.data.id}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(200);

    await request(server)
      .get(`/categories/${transpRes.body.data.id}`)
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .expect(404);
  });

  it('isolates categories strictly between users', async () => {
    const server = ctx.app.getHttpServer() as App;

    const created = await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Fornecedor' })
      .expect(201);

    const listB = await request(server)
      .get('/categories')
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(200);
    expect(listB.body.data).toEqual([]);

    await request(server)
      .get(`/categories/${created.body.data.id}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);

    await request(server)
      .patch(`/categories/${created.body.data.id}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ name: 'Hackeada' })
      .expect(404);

    await request(server)
      .delete(`/categories/${created.body.data.id}`)
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .expect(404);
  });

  it('returns 409 on duplicate category name for the same user, but allows same name across users', async () => {
    const server = ctx.app.getHttpServer() as App;

    await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Alimentação' })
      .expect(201);

    await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: 'Alimentação' })
      .expect(409);

    await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userB.accessToken}`)
      .send({ name: 'Alimentação' })
      .expect(201);
  });

  it('validates invalid payloads with 400 Bad Request', async () => {
    const server = ctx.app.getHttpServer() as App;

    await request(server)
      .post('/categories')
      .set('Authorization', `Bearer ${userA.accessToken}`)
      .send({ name: '   ' })
      .expect(400);
  });
});
