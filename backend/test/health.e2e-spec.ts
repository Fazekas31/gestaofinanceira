import request from 'supertest';
import { App } from 'supertest/types';
import { createTestApp, TestContext } from './helpers/test-app';

describe('Health (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('GET /health returns { data: { status: "ok" } }', async () => {
    const response = await request(ctx.app.getHttpServer() as App)
      .get('/health')
      .expect(200);

    expect(response.body).toEqual({ data: { status: 'ok' } });
  });
});
