import request from 'supertest';
import { App } from 'supertest/types';
import {
  createTestApp,
  TestContext,
  truncateAllTables,
} from './helpers/test-app';

describe('Auth (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(async () => {
    await truncateAllTables(ctx.prisma);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  describe('POST /auth/register', () => {
    it('creates a user and omits passwordHash from the response', async () => {
      const response = await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: 'Ana Silva',
          email: 'ana@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(201);

      expect(response.body.data).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Ana Silva',
          email: 'ana@tecksolucoes.com.br',
          createdAt: expect.any(String),
        }),
      );
      expect(response.body.data.passwordHash).toBeUndefined();
      expect(response.body.data.password).toBeUndefined();
    });

    it('rejects duplicate email with 409 Conflict', async () => {
      await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: 'Ana Silva',
          email: 'ana@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(201);

      await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: 'Ana Duplicada',
          email: 'ana@tecksolucoes.com.br',
          password: 'Password456',
        })
        .expect(409);
    });

    it('rejects invalid payloads and unknown fields with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: '',
          email: 'not-an-email',
          password: '123',
          role: 'ADMIN',
        })
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    beforeEach(async () => {
      await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: 'Carlos Souza',
          email: 'carlos@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(201);
    });

    it('returns 200 with accessToken and public user profile for valid credentials', async () => {
      const response = await request(ctx.app.getHttpServer() as App)
        .post('/auth/login')
        .send({
          email: 'carlos@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(200);

      expect(response.body.data.accessToken).toEqual(expect.any(String));
      expect(response.body.data.user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Carlos Souza',
          email: 'carlos@tecksolucoes.com.br',
        }),
      );
      expect(response.body.data.user.passwordHash).toBeUndefined();
    });

    it('returns 401 for wrong password or unknown email', async () => {
      await request(ctx.app.getHttpServer() as App)
        .post('/auth/login')
        .send({
          email: 'carlos@tecksolucoes.com.br',
          password: 'WrongPassword',
        })
        .expect(401);

      await request(ctx.app.getHttpServer() as App)
        .post('/auth/login')
        .send({
          email: 'nobody@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(401);
    });
  });

  describe('GET /auth/me', () => {
    it('returns 401 when token is missing or invalid', async () => {
      await request(ctx.app.getHttpServer() as App)
        .get('/auth/me')
        .expect(401);

      await request(ctx.app.getHttpServer() as App)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token')
        .expect(401);
    });

    it('returns 200 with the authenticated user when a valid Bearer JWT is provided', async () => {
      await request(ctx.app.getHttpServer() as App)
        .post('/auth/register')
        .send({
          name: 'Mariana Lima',
          email: 'mariana@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(201);

      const loginRes = await request(ctx.app.getHttpServer() as App)
        .post('/auth/login')
        .send({
          email: 'mariana@tecksolucoes.com.br',
          password: 'Password123',
        })
        .expect(200);

      const meRes = await request(ctx.app.getHttpServer() as App)
        .get('/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`)
        .expect(200);

      expect(meRes.body.data).toEqual(
        expect.objectContaining({
          id: loginRes.body.data.user.id,
          name: 'Mariana Lima',
          email: 'mariana@tecksolucoes.com.br',
        }),
      );
      expect(meRes.body.data.passwordHash).toBeUndefined();
    });
  });
});
