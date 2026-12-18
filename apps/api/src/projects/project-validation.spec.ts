import { BadRequestException } from '@nestjs/common';
import { validateBlueprint, validateProjectMutation, validateSessionMutation } from './project-validation.js';

const blueprint = {
  schemaVersion: 2,
  project: { name: 'Demo', slug: 'demo', description: 'Demo project', goalId: 'frontend-product', level: 'beginner' },
  requirements: { problem: 'A problem', targetUsers: ['Learners'], coreFeatures: ['Create item'], constraints: [], scope: { mustHave: ['Create item'], later: [], verticalSlice: 'Create and list' }, userStories: [{ role: 'Learner', action: 'Create', benefit: 'Save', acceptance: 'Visible' }] },
  architecture: { stack: ['Next.js'], stackProfile: 'starter', entities: [{ name: 'Item', description: 'An item', fields: [{ name: 'id', type: 'id', required: true, description: 'ID' }], reason: 'One entity' }], screens: [], routes: [], apiEndpoints: [], dataFlow: [], folderMap: [], decisions: [{ choice: 'Simple', reason: 'Small', tradeoff: 'Limited', revisitWhen: 'Later', level: 'beginner' }] },
  acceptanceCriteria: [{ id: 'a', criterion: 'Works', verification: 'Run test' }],
  milestones: [{ id: 'm', title: 'Start', outcome: 'Works', why: 'Learn', dependsOn: [] }],
  createdAt: new Date().toISOString(),
};

describe('learning project payload contracts', () => {
  it('accepts a bounded v2 Blueprint and returns server metadata', () => {
    expect(validateBlueprint(blueprint)).toEqual({ schemaVersion: 2, slug: 'demo', name: 'Demo' });
  });
  it('rejects unsupported schema, malformed slug and oversized data', () => {
    expect(() => validateBlueprint({ ...blueprint, schemaVersion: 3 })).toThrow(BadRequestException);
    expect(() => validateBlueprint({ ...blueprint, project: { ...blueprint.project, slug: '../bad' } })).toThrow(BadRequestException);
    expect(() => validateBlueprint({ ...blueprint, extra: 'x'.repeat(300_000) })).toThrow(BadRequestException);
    expect(() => validateBlueprint({ ...blueprint, ownerAccountId: 'attacker' })).toThrow(BadRequestException);
    expect(() => validateBlueprint({ ...blueprint, architecture: { ...blueprint.architecture, entities: [{ ...blueprint.architecture.entities[0], fields: [] }] } })).toThrow(BadRequestException);
  });
  it('requires revision and rejects owner injection', () => {
    expect(() => validateProjectMutation({ revision: 1, ownerAccountId: 'attacker', blueprint })).toThrow(BadRequestException);
    expect(validateProjectMutation({ revision: 2, blueprint }).revision).toBe(2);
  });
  it('bounds session payload and rejects malformed revisions', () => {
    expect(validateSessionMutation({ revision: 0, payload: { progress: [] } }).revision).toBe(0);
    expect(() => validateSessionMutation({ revision: -1, payload: {} })).toThrow(BadRequestException);
    expect(() => validateSessionMutation({ revision: 0, payload: { blob: 'x'.repeat(1_100_000) } })).toThrow(BadRequestException);
  });
});
