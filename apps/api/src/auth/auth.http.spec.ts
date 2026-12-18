import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { MenuModule } from '../sample/menu/menu.module.js';
import { OperationsModule } from '../sample/operations/operations.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { createFakePrisma, seedFakeOwner } from '../testing/fake-prisma.js';

describe('HTTP guard and persistent session contract', () => {
  let app: INestApplication;
  let base: string;
  let owner: string;
  let staff: string;
  beforeAll(async () => {
    const prisma = createFakePrisma(); seedFakeOwner(prisma);
    const module = await Test.createTestingModule({ imports: [AuthModule, MenuModule, OperationsModule] })
      .overrideProvider(PrismaService).useValue(prisma).compile();
    app = module.createNestApplication();
    await app.listen(0, '127.0.0.1'); base = await app.getUrl();
    const response = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'owner', password: 'owner-password' }) });
    owner = response.headers.get('set-cookie')!.split(';')[0];
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    await fetch(`${base}/staff`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: owner }, body: JSON.stringify({ name: 'Staff', username: 'staff-demo', password: 'test-password', role: 'staff' }) });
    const login = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'staff-demo', password: 'test-password' }) });
    staff = login.headers.get('set-cookie')!.split(';')[0];
  });
  afterAll(async () => { await app?.close(); });
  it('blocks unauthenticated requests', async () => {
    expect((await fetch(`${base}/sample/menu`)).status).toBe(401);
  });
  it('preserves role authorization', async () => {
    expect((await fetch(`${base}/sample/menu`, { headers: { Cookie: staff } })).status).toBe(200);
    expect((await fetch(`${base}/sample/menu`, { method: 'POST', headers: { Cookie: staff, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test', price: 1 }) })).status).toBe(403);
    expect((await fetch(`${base}/staff`, { headers: { Cookie: staff } })).status).toBe(403);
    expect((await fetch(`${base}/sample/orders/fake/pay`, { method: 'POST', headers: { Cookie: staff } })).status).toBe(403);
  });
  it('blocks foreign origins and supports logout revocation', async () => {
    const request = { method: 'POST', headers: { Cookie: owner, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test', price: 30000 }) };
    expect((await fetch(`${base}/sample/menu`, request)).status).toBe(201);
    expect((await fetch(`${base}/sample/menu`, { ...request, headers: { ...request.headers, Origin: 'https://untrusted.example' } })).status).toBe(403);
    await fetch(`${base}/auth/logout`, { method: 'POST', headers: { Cookie: owner } });
    expect((await fetch(`${base}/auth/me`, { headers: { Cookie: owner } })).status).toBe(401);
  });
});
