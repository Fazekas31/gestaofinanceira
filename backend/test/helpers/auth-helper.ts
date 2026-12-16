import request from 'supertest';
import { App } from 'supertest/types';

export interface TestAuthSession {
  accessToken: string;
  userId: string;
  email: string;
}

export async function registerAndLogin(
  httpServer: App,
  params: { name: string; email: string; password?: string },
): Promise<TestAuthSession> {
  const password = params.password ?? 'Password123';

  await request(httpServer)
    .post('/auth/register')
    .send({ name: params.name, email: params.email, password })
    .expect(201);

  const loginRes = await request(httpServer)
    .post('/auth/login')
    .send({ email: params.email, password })
    .expect(200);

  return {
    accessToken: loginRes.body.data.accessToken as string,
    userId: loginRes.body.data.user.id as string,
    email: loginRes.body.data.user.email as string,
  };
}
