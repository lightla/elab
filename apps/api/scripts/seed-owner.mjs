import { PrismaClient } from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Development bootstrap seeding is disabled in production.');
}
const username = process.env.BOOTSTRAP_OWNER_USERNAME;
const password = process.env.BOOTSTRAP_OWNER_PASSWORD;
const name = process.env.BOOTSTRAP_OWNER_NAME ?? 'Moka Owner';
if (!username || !/^[a-zA-Z0-9._-]{3,40}$/.test(username) || !password || password.length < 12 || password.length > 128 || typeof name !== 'string' || !name.trim() || name.length > 100) {
  throw new Error('Set BOOTSTRAP_OWNER_USERNAME and BOOTSTRAP_OWNER_PASSWORD (12–128 chars).');
}
const prisma = new PrismaClient();
try {
  const normalized = username.toLowerCase();
  const existing = await prisma.account.findUnique({ where: { username: normalized } });
  if (existing) throw new Error('Bootstrap username already exists; refusing to reset credentials.');
  const salt = randomBytes(16).toString('hex');
  await prisma.account.create({
    data: { username: normalized, name, role: 'owner', active: true, passwordSalt: salt, passwordHash: scryptSync(password, salt, 64).toString('hex') },
  });
  process.stdout.write('Development owner account created. Store credentials in a secret manager.\n');
} finally {
  await prisma.$disconnect();
}
