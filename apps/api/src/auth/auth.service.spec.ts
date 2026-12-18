import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { createFakePrisma, seedFakeOwner } from '../testing/fake-prisma.js';
import type { PrismaService } from '../prisma/prisma.service.js';

describe('Durable account sessions', () => {
  it('stores only a token hash and survives AuthService recreation', async () => {
    const db = createFakePrisma(); seedFakeOwner(db);
    const firstProcess = new AuthService(db as unknown as PrismaService);
    const session = await firstProcess.login('owner', 'owner-password', 'test');
    expect(session.user.role).toBe('owner');
    expect([...db.sessions.values()][0].tokenHash).not.toBe(session.token);
    expect([...db.sessions.values()][0]).not.toHaveProperty('token');
    const restartedProcess = new AuthService(db as unknown as PrismaService);
    expect((await restartedProcess.authenticate(session.token)).id).toBe(session.user.id);
    await restartedProcess.logout(session.token);
    await expect(restartedProcess.authenticate(session.token)).rejects.toThrow(UnauthorizedException);
  });

  it('revokes active sessions when role or account active state changes', async () => {
    const db = createFakePrisma(); seedFakeOwner(db);
    const auth = new AuthService(db as unknown as PrismaService);
    const user = await auth.create({ name: 'Nhân viên', username: 'test-staff', password: 'test-password', role: 'staff' });
    const session = await auth.login('test-staff', 'test-password', 'test');
    await auth.update(user.id, { role: 'cashier' });
    await expect(auth.authenticate(session.token)).rejects.toThrow(UnauthorizedException);
    const next = await auth.login('test-staff', 'test-password', 'test');
    expect(next.user.role).toBe('cashier');
    await auth.update(user.id, { active: false });
    await expect(auth.authenticate(next.token)).rejects.toThrow(UnauthorizedException);
    await expect(auth.login('test-staff', 'test-password', 'test')).rejects.toThrow(UnauthorizedException);
  });

  it('rejects an expired durable session', async () => {
    const db = createFakePrisma(); seedFakeOwner(db);
    const auth = new AuthService(db as unknown as PrismaService);
    const session = await auth.login('owner', 'owner-password', 'test');
    const stored = [...db.sessions.values()][0];
    stored.expiresAt = new Date(0);
    await expect(auth.authenticate(session.token)).rejects.toThrow(UnauthorizedException);
  });

  it('keeps at least one active owner', async () => {
    const db = createFakePrisma(); const owner = seedFakeOwner(db);
    const auth = new AuthService(db as unknown as PrismaService);
    await expect(auth.update(owner.id, { active: false })).rejects.toThrow(ConflictException);
    await expect(auth.update(owner.id, { role: 'staff' })).rejects.toThrow(ConflictException);
  });

  it('returns not found for malformed account IDs', async () => {
    const db = createFakePrisma(); seedFakeOwner(db);
    const auth = new AuthService(db as unknown as PrismaService);
    await expect(auth.update('not-a-uuid', { active: false })).rejects.toThrow(NotFoundException);
  });

  it('rejects invalid credentials and unknown tokens', async () => {
    const db = createFakePrisma(); seedFakeOwner(db);
    const auth = new AuthService(db as unknown as PrismaService);
    await expect(auth.login('owner', 'wrong', 'test')).rejects.toThrow(UnauthorizedException);
    await expect(auth.authenticate('fake')).rejects.toThrow(UnauthorizedException);
  });
});
