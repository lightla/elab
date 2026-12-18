import { BadRequestException } from '@nestjs/common';

export const MAX_BLUEPRINT_BYTES = 256 * 1024;
export const MAX_SESSION_BYTES = 1024 * 1024;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = (message: string): never => { throw new BadRequestException(message); };
const text = (value: unknown, min: number, max: number) =>
  typeof value === 'string' && value.trim().length >= min && value.length <= max;
const textArray = (value: unknown, min: number, max: number, itemMax: number) =>
  Array.isArray(value) && value.length >= min && value.length <= max && value.every((item) => text(item, 1, itemMax));
const objectArray = (value: unknown, min: number, max: number, check: (item: Record<string, unknown>) => boolean) =>
  Array.isArray(value) && value.length >= min && value.length <= max && value.every((item) => isRecord(item) && check(item));

export function validateJsonPayload(value: unknown, maxBytes: number, label: string): asserts value is Record<string, unknown> {
  if (!isRecord(value)) fail(`${label} phải là object JSON`);
  let encoded: string;
  try { encoded = JSON.stringify(value); } catch { fail(`${label} không phải JSON hợp lệ`); }
  if (Buffer.byteLength(encoded!, 'utf8') > maxBytes) fail(`${label} vượt giới hạn ${maxBytes} bytes`);
  let nodes = 0;
  const visit = (item: unknown, depth: number) => {
    nodes += 1;
    if (nodes > 20000 || depth > 20) fail(`${label} quá phức tạp`);
    if (Array.isArray(item)) {
      if (item.length > 2000) fail(`${label} có danh sách quá dài`);
      for (const child of item) visit(child, depth + 1);
    } else if (isRecord(item)) {
      for (const [key, child] of Object.entries(item)) {
        if (['__proto__', 'prototype', 'constructor'].includes(key)) fail(`${label} chứa key không được phép`);
        visit(child, depth + 1);
      }
    } else if (typeof item === 'string' && item.length > 10000) fail(`${label} có chuỗi quá dài`);
    else if (typeof item === 'number' && !Number.isFinite(item)) fail(`${label} có số không hợp lệ`);
    else if (item !== null && !['string', 'number', 'boolean'].includes(typeof item)) fail(`${label} chứa kiểu dữ liệu không được phép`);
  };
  visit(value, 0);
}

export function validateBlueprint(value: unknown) {
  validateJsonPayload(value, MAX_BLUEPRINT_BYTES, 'Blueprint');
  const blueprint = value as Record<string, unknown>;
  const allowedKeys = blueprint.schemaVersion === 1
    ? ['schemaVersion', 'project', 'requirements', 'architecture', 'acceptanceCriteria', 'createdAt']
    : ['schemaVersion', 'project', 'requirements', 'architecture', 'acceptanceCriteria', 'milestones', 'createdAt'];
  if (Object.keys(blueprint).some((key) => !allowedKeys.includes(key))) fail('Blueprint chứa trường ngoài schema được phép');
  const project = blueprint.project as Record<string, unknown>;
  if (!isRecord(project) || !text(project.name, 1, 60) || typeof project.slug !== 'string' ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || project.slug.length > 48 ||
    !text(project.description, 1, 500) ||
    !['fullstack-crud', 'frontend-product', 'backend-api', 'secure-app', 'reliable-workflow'].includes(String(project.goalId)) ||
    !['beginner', 'intermediate', 'advanced'].includes(String(project.level))) fail('Blueprint project metadata không hợp lệ');

  if (blueprint.schemaVersion !== 1 && blueprint.schemaVersion !== 2) fail('Chỉ hỗ trợ Blueprint schema v1/v2');
  const requirements = blueprint.requirements as Record<string, unknown>;
  const architecture = blueprint.architecture as Record<string, unknown>;
  if (!isRecord(requirements) || !isRecord(architecture) ||
    !text(requirements.problem, 1, 240) || !textArray(requirements.coreFeatures, 1, 8, 160) ||
    !Array.isArray(requirements.constraints) || requirements.constraints.length > 6 ||
    !requirements.constraints.every((item) => text(item, 1, 160)) ||
    !textArray(architecture.stack, 1, 10, 100) ||
    !Array.isArray(architecture.entities) || architecture.entities.length > 10 ||
    !objectArray(architecture.screens, 0, 20, (item) => text(item.name, 1, 60) && text(item.purpose, 1, 240)) ||
    !objectArray(architecture.apiEndpoints, 0, 40, (item) =>
      ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(String(item.method)) &&
      typeof item.path === 'string' && item.path.startsWith('/') && item.path.length <= 120 && text(item.purpose, 1, 180))) {
    fail('Blueprint requirements/architecture không hợp lệ');
  }

  if (blueprint.schemaVersion === 1) {
    if (!text(requirements.targetUsers, 1, 180) ||
      !(architecture.entities as unknown[]).every((entity: unknown) => isRecord(entity) && text(entity.name, 1, 60) &&
        Array.isArray(entity.fields) && entity.fields.length <= 20 && entity.fields.every((field) => text(field, 1, 60)) && text(entity.reason, 1, 240)) ||
      !Array.isArray(architecture.decisions) || architecture.decisions.length > 20 ||
      !architecture.decisions.every((item) => isRecord(item) && text(item.choice, 1, 120) && text(item.reason, 1, 240)) ||
      !textArray(blueprint.acceptanceCriteria, 1, 30, 240) || typeof blueprint.createdAt !== 'string' ||
      !Number.isFinite(Date.parse(blueprint.createdAt))) fail('Blueprint v1 không hợp lệ');
  } else {
    const scope = requirements.scope as Record<string, unknown>;
    const v2EntitiesValid = objectArray(architecture.entities, 1, 10, (entity: Record<string, unknown>) =>
      text(entity.name, 1, 60) && text(entity.description, 1, 180) && text(entity.reason, 1, 240) &&
      objectArray(entity.fields, 1, 20, (field) =>
        text(field.name, 1, 60) && ['id', 'string', 'text', 'number', 'boolean', 'date', 'enum'].includes(String(field.type)) &&
        typeof field.required === 'boolean' && text(field.description, 1, 180) &&
        (field.example === undefined || text(field.example, 0, 120))));
    if (!Array.isArray(requirements.targetUsers) || !textArray(requirements.targetUsers, 1, 8, 100) ||
      !isRecord(scope) || !textArray(scope.mustHave, 1, 8, 160) ||
      !Array.isArray(scope.later) || scope.later.length > 8 || !scope.later.every((item) => text(item, 1, 160)) ||
      !text(scope.verticalSlice, 1, 240) ||
      !objectArray(requirements.userStories, 1, 8, (item) => text(item.role, 1, 100) && text(item.action, 1, 160) && text(item.benefit, 1, 160) && text(item.acceptance, 1, 200)) ||
      architecture.stackProfile !== 'starter' && architecture.stackProfile !== 'balanced' ||
      !v2EntitiesValid ||
      !objectArray(architecture.routes, 0, 30, (item) => typeof item.path === 'string' && item.path.startsWith('/') && item.path.length <= 120 && text(item.screen, 1, 60) && text(item.purpose, 1, 180)) ||
      !Array.isArray(architecture.dataFlow) || architecture.dataFlow.length > 20 || !architecture.dataFlow.every((item) => text(item, 1, 240)) ||
      !Array.isArray(architecture.folderMap) || architecture.folderMap.length > 30 || !architecture.folderMap.every((item) => text(item, 1, 180)) ||
      !objectArray(architecture.decisions, 1, 20, (item) => text(item.choice, 1, 120) && text(item.reason, 1, 240) && text(item.tradeoff, 1, 240) && text(item.revisitWhen, 1, 180) && ['beginner', 'intermediate', 'advanced'].includes(String(item.level))) ||
      !objectArray(architecture.apiEndpoints, 0, 40, (item) =>
        ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'].includes(String(item.method)) &&
        typeof item.path === 'string' && item.path.startsWith('/') && item.path.length <= 120 &&
        text(item.purpose, 1, 180) && Array.isArray(item.request) && item.request.length <= 12 && item.request.every((entry) => text(entry, 1, 120)) &&
        Array.isArray(item.response) && item.response.length <= 12 && item.response.every((entry) => text(entry, 1, 120)) &&
        Array.isArray(item.statusCodes) && item.statusCodes.length >= 1 && item.statusCodes.length <= 8 &&
        item.statusCodes.every((code) => Number.isInteger(code) && Number(code) >= 100 && Number(code) <= 599)) ||
      !objectArray(blueprint.acceptanceCriteria, 1, 30, (item) => text(item.id, 1, 32) && text(item.criterion, 1, 240) && text(item.verification, 1, 240)) ||
      !objectArray(blueprint.milestones, 1, 12, (item) => text(item.id, 1, 40) && text(item.title, 1, 100) && text(item.outcome, 1, 200) && text(item.why, 1, 200) && Array.isArray(item.dependsOn) && item.dependsOn.length <= 8 && item.dependsOn.every((entry) => text(entry, 1, 40))) ||
      typeof blueprint.createdAt !== 'string' || !Number.isFinite(Date.parse(blueprint.createdAt))) fail('Blueprint v2 không hợp lệ');
  }
  return { schemaVersion: blueprint.schemaVersion as number, slug: project.slug as string, name: (project.name as string).trim() };
}

export function validateProjectMutation(body: unknown) {
  if (!isRecord(body) || Object.keys(body).some((key) => !['revision', 'blueprint'].includes(key)) ||
    !Number.isSafeInteger(body.revision) || (body.revision as number) < 1) {
    fail('Yêu cầu cập nhật project không hợp lệ; cần revision hiện tại');
  }
  const record = body as Record<string, unknown>;
  const metadata = validateBlueprint(record.blueprint);
  return { revision: record.revision as number, blueprint: record.blueprint, ...metadata };
}

export function validateSessionMutation(body: unknown) {
  if (!isRecord(body) || Object.keys(body).some((key) => !['revision', 'payload'].includes(key)) ||
    !Number.isSafeInteger(body.revision) || (body.revision as number) < 0) {
    fail('Yêu cầu cập nhật session không hợp lệ; cần revision (0 nếu tạo mới)');
  }
  const record = body as Record<string, unknown>;
  validateJsonPayload(record.payload, MAX_SESSION_BYTES, 'Project session');
  return { revision: record.revision as number, payload: record.payload };
}
