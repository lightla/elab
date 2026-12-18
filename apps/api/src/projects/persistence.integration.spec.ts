import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AuthModule } from '../auth/auth.module.js';
import { LearningProjectsModule } from './learning-projects.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from '../auth/auth.service.js';
import { LearningProjectsService } from './learning-projects.service.js';

const enabled = process.env.RUN_DB_INTEGRATION === '1';

async function freePort() {
  const server = createServer();
  await new Promise<void>((resolve, reject) => server.listen(0, '127.0.0.1', (error?: Error) => error ? reject(error) : resolve()));
  const port = (server.address() as { port: number }).port;
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}
async function launchApiWithSession(token: string) {
  const port = await freePort();
  const child: ChildProcess = spawn(process.execPath, ['dist/main.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  const baseUrl = `http://127.0.0.1:${port}`;
  const url = `${baseUrl}/auth/me`;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`API process exited during startup: ${child.exitCode}`);
    try {
      const response = await fetch(url, { headers: { Cookie: `lab_session=${token}` } });
      if (response.status === 200) return { child, response, baseUrl };
      if (response.status !== 401) throw new Error(`Unexpected API readiness status ${response.status}`);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Unexpected API')) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  child.kill('SIGKILL');
  throw new Error('API process did not become ready');
}
async function stopApi(child: ChildProcess) {
  if (child.exitCode !== null || child.killed) return;
  const exited = new Promise<void>((resolve) => child.once('exit', () => resolve()));
  child.kill('SIGTERM');
  await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 5000))]);
  if (child.exitCode === null) {
    child.kill('SIGKILL');
    await exited;
  }
}
const blueprint = () => ({
  schemaVersion: 2,
  project: { name: 'Persistence integration', slug: `persistence-${Date.now()}`, description: 'DB integration', goalId: 'frontend-product', level: 'beginner' },
  requirements: { problem: 'Persist', targetUsers: ['Learners'], coreFeatures: ['Create project'], constraints: [], scope: { mustHave: ['Create project'], later: [], verticalSlice: 'Create and reload' }, userStories: [{ role: 'Learner', action: 'Create project', benefit: 'Persist data', acceptance: 'Can reload' }] },
  architecture: { stack: ['Next.js'], stackProfile: 'starter', entities: [{ name: 'Item', description: 'Item', fields: [{ name: 'id', type: 'id', required: true, description: 'ID' }], reason: 'Simple' }], screens: [], routes: [], apiEndpoints: [], dataFlow: [], folderMap: [], decisions: [{ choice: 'Keep simple', reason: 'Test', tradeoff: 'None', revisitWhen: 'Later', level: 'beginner' }] },
  acceptanceCriteria: [{ id: 'a', criterion: 'Persist', verification: 'Read' }],
  milestones: [{ id: 'm', title: 'Persist', outcome: 'Saved', why: 'Test', dependsOn: [] }],
  createdAt: new Date().toISOString(),
});

describe.skipIf(!enabled)('PostgreSQL persistence integration', () => {
  const firstDb = new PrismaService();
  const secondDb = new PrismaService();
  let accountIds: string[] = [];
  beforeAll(async () => { await firstDb.$connect(); await secondDb.$connect(); });
  afterAll(async () => {
    for (const ownerAccountId of accountIds) {
      await firstDb.learningProject.deleteMany({ where: { ownerAccountId } });
      await firstDb.account.deleteMany({ where: { id: ownerAccountId } });
    }
    await secondDb.$disconnect(); await firstDb.$disconnect();
  });

  it('keeps an authenticated session across real API process restarts and revokes it', async () => {
    const username = `restart-${Date.now()}`;
    const auth = new AuthService(firstDb);
    const user = await auth.create({ name: 'Restart Test', username, password: 'integration-password', role: 'owner' });
    accountIds.push(user.id);
    const session = await auth.login(username, 'integration-password', 'integration');

    const firstProcess = await launchApiWithSession(session.token);
    expect((await firstProcess.response.json() as { id: string }).id).toBe(user.id);
    await stopApi(firstProcess.child);

    const secondProcess = await launchApiWithSession(session.token);
    expect((await secondProcess.response.json() as { id: string }).id).toBe(user.id);
    await auth.logout(session.token);
    const revoked = await fetch(`${secondProcess.baseUrl}/auth/me`, { headers: { Cookie: `lab_session=${session.token}` } });
    expect(revoked.status).toBe(401);
    await stopApi(secondProcess.child);
    await expect(auth.authenticate(session.token)).rejects.toThrow(UnauthorizedException);
  });

  it('isolates owners, enforces optimistic revision and persists project session', async () => {
    const auth = new AuthService(firstDb);
    const ownerA = await auth.create({ name: 'Owner A', username: `owner-a-${Date.now()}`, password: 'integration-password', role: 'owner' });
    const ownerB = await auth.create({ name: 'Owner B', username: `owner-b-${Date.now()}`, password: 'integration-password', role: 'owner' });
    accountIds.push(ownerA.id, ownerB.id);
    const projectsA = new LearningProjectsService(firstDb);
    const projectsB = new LearningProjectsService(secondDb);
    const created = await projectsA.create(ownerA.id, blueprint());
    expect((await projectsB.list(ownerB.id)).total).toBe(0);
    await expect(projectsB.get(ownerB.id, created.id)).rejects.toThrow(NotFoundException);

    const updateBody = { revision: 1, blueprint: { ...blueprint(), project: { ...blueprint().project, slug: created.slug, name: 'Updated' } } };
    const outcomes = await Promise.allSettled([
      projectsA.update(ownerA.id, created.id, updateBody),
      projectsB.update(ownerA.id, created.id, updateBody),
    ]);
    expect(outcomes.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = outcomes.find((result) => result.status === 'rejected') as PromiseRejectedResult;
    expect(rejected.reason).toBeInstanceOf(ConflictException);

    const session = await projectsA.putSession(ownerA.id, created.id, { revision: 0, payload: { progress: { milestone: 'm' } } });
    const reloaded = await projectsB.getSession(ownerA.id, created.id);
    expect(reloaded.revision).toBe(session.revision);
    expect(reloaded.payload).toEqual({ progress: { milestone: 'm' } });
  });

  it('enforces ownership through authenticated HTTP routes and rejects owner injection', async () => {
    const auth = new AuthService(firstDb);
    const ownerA = await auth.create({ name: 'HTTP Owner A', username: `http-a-${Date.now()}`, password: 'integration-password', role: 'owner' });
    const ownerB = await auth.create({ name: 'HTTP Owner B', username: `http-b-${Date.now()}`, password: 'integration-password', role: 'owner' });
    accountIds.push(ownerA.id, ownerB.id);
    const module = await Test.createTestingModule({ imports: [AuthModule, LearningProjectsModule] })
      .overrideProvider(PrismaService).useValue(firstDb).compile();
    const app: NestExpressApplication = module.createNestApplication<NestExpressApplication>({ bodyParser: false });
    app.useBodyParser('json', { limit: '1100kb' });
    await app.listen(0, '127.0.0.1');
    try {
      const base = await app.getUrl();
      const login = async (username: string) => {
        const response = await fetch(`${base}/auth/login`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password: 'integration-password' }),
        });
        expect(response.status).toBe(201);
        return response.headers.get('set-cookie')!.split(';')[0];
      };
      const cookieA = await login(ownerA.username);
      const cookieB = await login(ownerB.username);
      const createdResponse = await fetch(`${base}/learning/projects`, {
        method: 'POST', headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify(blueprint()),
      });
      expect(createdResponse.status).toBe(201);
      const created = await createdResponse.json() as { id: string; revision: number };
      expect((await fetch(`${base}/learning/projects`, { headers: { Cookie: cookieB } })).status).toBe(200);
      expect((await (await fetch(`${base}/learning/projects`, { headers: { Cookie: cookieB } })).json() as { total: number }).total).toBe(0);
      expect((await fetch(`${base}/learning/projects/${created.id}`, { headers: { Cookie: cookieB } })).status).toBe(404);
      expect((await fetch(`${base}/learning/projects/${created.id}/session`, { headers: { Cookie: cookieB } })).status).toBe(404);
      const largeSession = await fetch(`${base}/learning/projects/${created.id}/session`, {
        method: 'PUT', headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: 0, payload: { evidence: Array.from({ length: 25 }, () => 'x'.repeat(9_000)) } }),
      });
      expect(largeSession.status).toBe(200);
      const savedSession = await (await fetch(`${base}/learning/projects/${created.id}/session`, { headers: { Cookie: cookieA } })).json() as { payload: { evidence: string[] } };
      expect(savedSession.payload.evidence.join('').length).toBe(225_000);
      const injection = await fetch(`${base}/learning/projects/${created.id}`, {
        method: 'PUT', headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: 1, ownerAccountId: ownerB.id, blueprint: blueprint() }),
      });
      expect(injection.status).toBe(400);
    } finally {
      await app.close();
    }
  });
});
