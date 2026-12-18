import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Prisma, type Account as DbAccount } from '@prisma/client';
import { StaffInput, StaffUpdateInput } from './auth.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type Role = 'owner' | 'manager' | 'staff' | 'cashier';
export type PublicAccount = Pick<DbAccount, 'id' | 'name' | 'username' | 'role' | 'active'>;
export const COOKIE = 'lab_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const roles: Role[] = ['owner', 'manager', 'staff', 'cashier'];

@Injectable()
export class AuthService {
  private attempts = new Map<string, { count: number; until: number }>();
  constructor(private readonly prisma: PrismaService) {}

  private public(account: DbAccount): PublicAccount {
    return { id: account.id, name: account.name, username: account.username, role: account.role, active: account.active };
  }

  async list(): Promise<PublicAccount[]> {
    const accounts = await this.prisma.account.findMany({ orderBy: { createdAt: 'asc' } });
    return accounts.map((account) => this.public(account));
  }

  async create(input: StaffInput): Promise<PublicAccount> {
    this.validateCreate(input, 8);
    const username = input.username.toLowerCase();
    const salt = randomBytes(16).toString('hex');
    const passwordHash = scryptSync(input.password, salt, 64).toString('hex');
    try {
      const account = await this.prisma.account.create({
        data: { name: input.name.trim(), username, role: input.role, passwordSalt: salt, passwordHash },
      });
      return this.public(account);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('Username đã tồn tại');
      throw error;
    }
  }

  private validateCreate(input: StaffInput, minimumLength: number) {
    if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.length > 100 ||
      typeof input.username !== 'string' || !/^[a-zA-Z0-9._-]{3,40}$/.test(input.username) ||
      typeof input.password !== 'string' || input.password.length < minimumLength || input.password.length > 128 ||
      !roles.includes(input.role)) throw new BadRequestException('Tên, username (3–40 ký tự), mật khẩu (8–128 ký tự) hoặc vai trò không hợp lệ');
  }

  async update(id: string, input: StaffUpdateInput): Promise<PublicAccount> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new NotFoundException('Không tìm thấy nhân viên');
    if (!input || Object.keys(input).length === 0 || Object.keys(input).some((key) => !['name', 'role', 'active'].includes(key))) throw new BadRequestException('Trường cập nhật không hợp lệ');
    if (input.name !== undefined && (typeof input.name !== 'string' || !input.name.trim() || input.name.length > 100)) throw new BadRequestException('Tên không hợp lệ');
    if (input.role !== undefined && !roles.includes(input.role)) throw new BadRequestException('Vai trò không hợp lệ');
    if (input.active !== undefined && typeof input.active !== 'boolean') throw new BadRequestException('Trạng thái không hợp lệ');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const account = await tx.account.findUnique({ where: { id } });
        if (!account) throw new NotFoundException('Không tìm thấy nhân viên');
        const removesOwner = account.role === 'owner' && account.active &&
          (input.active === false || (input.role !== undefined && input.role !== 'owner'));
        if (removesOwner) {
          const activeOwners = await tx.account.count({ where: { role: 'owner', active: true } });
          if (activeOwners <= 1) throw new ConflictException('Phải giữ ít nhất một owner hoạt động');
        }
        const updated = await tx.account.update({ where: { id }, data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.active !== undefined ? { active: input.active } : {}),
        } });
        if (input.role !== undefined || input.active !== undefined) {
          await tx.authSession.updateMany({ where: { accountId: id, revokedAt: null }, data: { revokedAt: new Date() } });
        }
        return this.public(updated);
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') throw new NotFoundException('Không tìm thấy nhân viên');
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') throw new ConflictException('Tài khoản thay đổi đồng thời; vui lòng thử lại');
      throw error;
    }
  }

  async login(username: unknown, password: unknown, ip: string) {
    const now = Date.now();
    const limit = this.attempts.get(ip);
    if (limit && limit.until > now && limit.count >= 10) throw new UnauthorizedException('Quá nhiều lần đăng nhập. Thử lại sau 1 phút.');
    if (typeof username !== 'string' || !/^[a-zA-Z0-9._-]{3,40}$/.test(username) || typeof password !== 'string' || password.length > 128) throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    const account = await this.prisma.account.findUnique({ where: { username: username.toLowerCase() } });
    const salt = account?.passwordSalt ?? 'moka-dummy-salt';
    const supplied = scryptSync(password, salt, 64);
    const expected = Buffer.from(account?.passwordHash ?? '0'.repeat(128), 'hex');
    if (!account?.active || expected.length !== supplied.length || !timingSafeEqual(supplied, expected)) {
      this.attempts.set(ip, { count: limit && limit.until > now ? limit.count + 1 : 1, until: now + 60000 });
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }
    this.attempts.delete(ip);
    const expiredBefore = new Date(now);
    await this.prisma.authSession.deleteMany({ where: { expiresAt: { lt: expiredBefore } } });
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(now + SESSION_TTL_MS);
    await this.prisma.authSession.create({
      data: { accountId: account.id, tokenHash: createHash('sha256').update(token).digest('hex'), expiresAt },
    });
    return { token, user: this.public(account) };
  }

  async authenticate(token: string | undefined): Promise<PublicAccount> {
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) throw new UnauthorizedException('Vui lòng đăng nhập');
    const session = await this.prisma.authSession.findUnique({
      where: { tokenHash: createHash('sha256').update(token).digest('hex') },
      include: { account: true },
    });
    if (!session || session.revokedAt || session.expiresAt <= new Date() || !session.account.active) {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
    }
    return this.public(session.account);
  }

  async logout(token?: string) {
    if (token && /^[a-f0-9]{64}$/i.test(token)) {
      await this.prisma.authSession.updateMany({
        where: { tokenHash: createHash('sha256').update(token).digest('hex'), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }
}
