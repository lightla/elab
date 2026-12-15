import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { MenuModule } from '../sample/menu/menu.module.js';
import { OperationsModule } from '../sample/operations/operations.module.js';

describe('HTTP guard và cookie thực tế', () => {
  let app: INestApplication;
  let base: string;
  let owner: string;
  let staff: string;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AuthModule, MenuModule, OperationsModule] }).compile();
    app = module.createNestApplication();
    await app.listen(0, '127.0.0.1'); base = await app.getUrl();
    const response = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'owner', password: 'owner' }) });
    owner = response.headers.get('set-cookie')!.split(';')[0];
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    await fetch(`${base}/staff`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: owner }, body: JSON.stringify({ name: 'Staff', username: 'staff-demo', password: 'test-password', role: 'staff' }) });
    const login = await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'staff-demo', password: 'test-password' }) });
    staff = login.headers.get('set-cookie')!.split(';')[0];
  });
  afterAll(async () => { await app?.close(); });
  it('chặn request chưa đăng nhập', async () => {
    expect((await fetch(`${base}/sample/menu`)).status).toBe(401);
  });
  it('staff đọc menu nhưng không sửa menu, không xem tài khoản hoặc thu tiền', async () => {
    expect((await fetch(`${base}/sample/menu`, { headers: { Cookie: staff } })).status).toBe(200);
    expect((await fetch(`${base}/sample/menu`, { method: 'POST', headers: { Cookie: staff, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test', price: 1 }) })).status).toBe(403);
    expect((await fetch(`${base}/staff`, { headers: { Cookie: staff } })).status).toBe(403);
    expect((await fetch(`${base}/sample/orders/fake/pay`, { method: 'POST', headers: { Cookie: staff } })).status).toBe(403);
  });
  it('owner được tạo món và chặn request từ origin khác', async () => {
    const request = { method: 'POST', headers: { Cookie: owner, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test', price: 30000 }) };
    expect((await fetch(`${base}/sample/menu`, request)).status).toBe(201);
    expect((await fetch(`${base}/sample/menu`, { ...request, headers: { ...request.headers, Origin: 'https://untrusted.example' } })).status).toBe(403);
  });
});
