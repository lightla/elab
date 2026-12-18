import { randomUUID, scryptSync } from 'node:crypto';

type Row = Record<string, any>;
export class FakePrisma {
  accounts = new Map<string, Row>();
  sessions = new Map<string, Row>();
  account = {
    findMany: async () => [...this.accounts.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    findUnique: async ({ where }: any) => [...this.accounts.values()].find((row) => Object.entries(where).every(([key, value]) => row[key] === value)) ?? null,
    create: async ({ data }: any) => {
      if ([...this.accounts.values()].some((row) => row.username === data.username)) throw new Error('duplicate');
      const now = new Date(); const row = { id: randomUUID(), active: true, createdAt: now, updatedAt: now, ...data };
      this.accounts.set(row.id, row); return row;
    },
    update: async ({ where, data }: any) => {
      const row = this.accounts.get(where.id); if (!row) throw new Error('missing');
      Object.assign(row, data, { updatedAt: new Date() }); return row;
    },
    count: async ({ where }: any = {}) => [...this.accounts.values()].filter((row) => Object.entries(where ?? {}).every(([key, value]) => row[key] === value)).length,
  };
  authSession = {
    create: async ({ data }: any) => {
      const row = { id: randomUUID(), revokedAt: null, createdAt: new Date(), ...data }; this.sessions.set(row.tokenHash, row); return row;
    },
    findUnique: async ({ where, include }: any) => {
      const row = this.sessions.get(where.tokenHash); if (!row) return null;
      return include?.account ? { ...row, account: this.accounts.get(row.accountId) } : row;
    },
    updateMany: async ({ where, data }: any) => {
      let count = 0;
      for (const row of this.sessions.values()) if (Object.entries(where).every(([key, value]) => {
        if (value && typeof value === 'object' && 'lt' in value) return row[key] < (value as { lt: Date }).lt;
        return row[key] === value;
      })) { Object.assign(row, data); count += 1; }
      return { count };
    },
    deleteMany: async ({ where }: any) => {
      let count = 0;
      for (const [key, row] of this.sessions) if (where.expiresAt?.lt && row.expiresAt < where.expiresAt.lt) { this.sessions.delete(key); count += 1; }
      return { count };
    },
  };
  $transaction = async (operation: any) => Array.isArray(operation) ? Promise.all(operation) : operation(this);
}
export function createFakePrisma() {
  return new FakePrisma();
}
export function seedFakeOwner(db: FakePrisma) {
  const salt = 'test-owner-salt';
  const row = { id: randomUUID(), username: 'owner', name: 'Test Owner', role: 'owner', active: true,
    passwordSalt: salt, passwordHash: scryptSync('owner-password', salt, 64).toString('hex'), createdAt: new Date(), updatedAt: new Date() };
  db.accounts.set(row.id, row);
  return row;
}
