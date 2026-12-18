import { ConflictException, NotFoundException } from '@nestjs/common';
import { LearningProjectsService } from './learning-projects.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

const blueprint = {
  schemaVersion: 2, project: { name: 'Demo', slug: 'demo', description: 'Demo', goalId: 'frontend-product', level: 'beginner' },
  requirements: { problem: 'P', targetUsers: ['Learners'], coreFeatures: ['Create'], constraints: [], scope: { mustHave: ['Create'], later: [], verticalSlice: 'Create' }, userStories: [{ role: 'Learner', action: 'Create', benefit: 'Save', acceptance: 'Visible' }] },
  architecture: { stack: ['Next'], stackProfile: 'starter', entities: [{ name: 'Item', description: 'Item', fields: [{ name: 'id', type: 'id', required: true, description: 'ID' }], reason: 'Simple' }], screens: [], routes: [], apiEndpoints: [], dataFlow: [], folderMap: [], decisions: [{ choice: 'Simple', reason: 'Small', tradeoff: 'Limited', revisitWhen: 'Later', level: 'beginner' }] },
  acceptanceCriteria: [{ id: 'a', criterion: 'Works', verification: 'Run' }], milestones: [{ id: 'm', title: 'Start', outcome: 'Works', why: 'Learn', dependsOn: [] }], createdAt: new Date().toISOString(),
};

function serviceWith(overrides: Record<string, any> = {}) {
  const prisma: any = {
    learningProject: {
      count: vi.fn().mockResolvedValue(0),
      findFirst: vi.fn().mockResolvedValue({ id: 'project-1', ownerAccountId: 'owner-a', revision: 1, deletedAt: null }),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      create: vi.fn(),
      findMany: vi.fn().mockResolvedValue([]),
      ...overrides.learningProject,
    },
    learningProjectSession: {
      findUnique: vi.fn().mockResolvedValue(null), create: vi.fn(),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      findUniqueOrThrow: vi.fn().mockResolvedValue({ revision: 2 }),
      ...overrides.learningProjectSession,
    },
  };
  prisma.$transaction = vi.fn(async (arg: any) => Array.isArray(arg) ? Promise.all(arg) : arg(prisma));
  return new LearningProjectsService(prisma as PrismaService);
}

describe('Learning project ownership and revisions', () => {
  it('returns 404 for malformed project IDs before querying Prisma', async () => {
    const service = serviceWith();
    await expect(service.get('owner-a', 'not-a-uuid')).rejects.toThrow(NotFoundException);
  });
  it('returns 404 for a project owned by another account', async () => {
    const service = serviceWith({ learningProject: { findFirst: vi.fn().mockResolvedValue(null) } });
    await expect(service.get('owner-b', 'project-1')).rejects.toThrow(NotFoundException);
  });
  it('returns 409 for stale revision while preserving 404 for foreign IDs', async () => {
    const stale = serviceWith({ learningProject: { updateMany: vi.fn().mockResolvedValue({ count: 0 }), findFirst: vi.fn().mockResolvedValue({ id: '123e4567-e89b-42d3-a456-426614174000', revision: 3 }) } });
    const body = { revision: 1, blueprint };
    await expect(stale.update('owner-a', '123e4567-e89b-42d3-a456-426614174000', body)).rejects.toThrow(ConflictException);
    const foreign = serviceWith({ learningProject: { updateMany: vi.fn().mockResolvedValue({ count: 0 }), findFirst: vi.fn().mockResolvedValue(null) } });
    await expect(foreign.update('owner-b', '123e4567-e89b-42d3-a456-426614174000', body)).rejects.toThrow(NotFoundException);
  });
  it('enforces per-account project quota', async () => {
    const service = serviceWith({ learningProject: { count: vi.fn().mockResolvedValue(50) } });
    await expect(service.create('owner-a', blueprint)).rejects.toThrow(ConflictException);
  });
});
