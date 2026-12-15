import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { StaffInput, StaffUpdateInput } from './auth.dto.js';

export type Role = 'owner' | 'manager' | 'staff' | 'cashier';
type Account = { id: string; name: string; username: string; role: Role; active: boolean; salt: string; hash: string };
export type PublicAccount = Omit<Account, 'salt' | 'hash'>;
export const COOKIE = 'lab_session';

@Injectable()
export class AuthService {
  private accounts: Account[] = [];
  private sessions = new Map<string, { userId: string; expires: number }>();
  private attempts = new Map<string, { count: number; until: number }>();
  constructor() {
    // Tài khoản demo theo yêu cầu: owner/owner. Ngoại lệ ngắn chỉ áp dụng seed nội bộ.
    this.createAccount({ name: 'Người học Lab', username: 'owner', password: 'owner', role: 'owner' }, 1);
  }
  private public(account: Account): PublicAccount {
    const { salt: _salt, hash: _hash, ...safe } = account; return safe;
  }
  list() { return this.accounts.map((row) => this.public(row)); }
  create(input: StaffInput) {
    return this.createAccount(input, 8);
  }
  private createAccount(input: StaffInput, minimumLength: number) {
    if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 100 || typeof input.username !== 'string' || !/^[a-zA-Z0-9._-]{3,40}$/.test(input.username) || typeof input.password !== 'string' || input.password.length < minimumLength || input.password.length > 128 || !['owner', 'manager', 'staff', 'cashier'].includes(input.role)) throw new BadRequestException('Tên, username (3–40 ký tự), mật khẩu (8–128 ký tự) hoặc vai trò không hợp lệ');
    const username = input.username.toLowerCase();
    if (this.accounts.some((row) => row.username === username)) throw new ConflictException('Username đã tồn tại');
    // Salt riêng từng tài khoản; chỉ giữ hash, không giữ mật khẩu gốc.
    const salt = randomBytes(16).toString('hex');
    const account: Account = { id: randomUUID(), name: input.name.trim(), username, role: input.role, active: true, salt, hash: scryptSync(input.password, salt, 64).toString('hex') };
    this.accounts.push(account); return this.public(account);
  }
  update(id: string, input: StaffUpdateInput) {
    const account = this.accounts.find((row) => row.id === id);
    if (!account) throw new NotFoundException('Không tìm thấy nhân viên');
    if (!input || Object.keys(input).some((key) => !['name', 'role', 'active'].includes(key))) throw new BadRequestException('Trường cập nhật không hợp lệ');
    if (input.name !== undefined && (typeof input.name !== 'string' || !input.name.trim() || input.name.length > 100)) throw new BadRequestException('Tên không hợp lệ');
    if (input.role !== undefined && !['owner', 'manager', 'staff', 'cashier'].includes(input.role)) throw new BadRequestException('Vai trò không hợp lệ');
    if (input.active !== undefined && typeof input.active !== 'boolean') throw new BadRequestException('Trạng thái không hợp lệ');
    if (account.role === 'owner' && account.active && (input.active === false || (input.role && input.role !== 'owner')) && this.accounts.filter((row) => row.role === 'owner' && row.active).length === 1) throw new ConflictException('Phải giữ ít nhất một owner hoạt động');
    if (input.name !== undefined) account.name = input.name.trim();
    if (input.role !== undefined) account.role = input.role;
    if (input.active !== undefined) account.active = input.active;
    // Role mới có hiệu lực bằng việc thu hồi mọi phiên cũ của tài khoản.
    for (const [token, session] of this.sessions) if (session.userId === id) this.sessions.delete(token);
    return this.public(account);
  }
  login(username: unknown, password: unknown, ip: string) {
    const limit = this.attempts.get(ip);
    if (limit && limit.until > Date.now() && limit.count >= 10) throw new UnauthorizedException('Quá nhiều lần đăng nhập. Thử lại sau 1 phút.');
    if (typeof username !== 'string' || typeof password !== 'string' || password.length > 128) throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    const account = this.accounts.find((row) => row.username === username.toLowerCase());
    const supplied = scryptSync(password, account?.salt ?? 'lab-dummy-salt', 64);
    if (!account?.active || !timingSafeEqual(supplied, Buffer.from(account.hash, 'hex'))) {
      this.attempts.set(ip, { count: limit && limit.until > Date.now() ? limit.count + 1 : 1, until: Date.now() + 60000 });
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }
    this.attempts.delete(ip);
    for (const [token, session] of this.sessions) if (session.expires < Date.now()) this.sessions.delete(token);
    const token = randomBytes(32).toString('hex');
    this.sessions.set(token, { userId: account.id, expires: Date.now() + 8 * 60 * 60 * 1000 });
    return { token, user: this.public(account) };
  }
  authenticate(token: string | undefined) {
    const session = token ? this.sessions.get(token) : undefined;
    if (!session || session.expires < Date.now()) { if (token) this.sessions.delete(token); throw new UnauthorizedException('Vui lòng đăng nhập'); }
    const user = this.accounts.find((row) => row.id === session.userId && row.active);
    if (!user) throw new UnauthorizedException('Tài khoản đã bị khóa');
    return this.public(user);
  }
  logout(token?: string) { if (token) this.sessions.delete(token); }
}
