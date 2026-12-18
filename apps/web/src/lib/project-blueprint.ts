import { z } from 'zod';

export const validGoalIds = ['fullstack-crud', 'frontend-product', 'backend-api', 'secure-app', 'reliable-workflow'] as const;
const goalSchema = z.enum(validGoalIds);
const shortText = (max: number) => z.string().trim().min(1).max(max);
const textList = z.array(shortText(160)).min(1).max(8);

export const projectIdeaSchema = z.object({
  name: shortText(60),
  description: shortText(500),
  goalId: goalSchema,
  targetUsers: shortText(180),
  problem: shortText(240),
  coreFeatures: textList,
  constraints: z.array(shortText(160)).max(6),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
});
export type ProjectIdea = z.infer<typeof projectIdeaSchema>;

const entitySchema = z.object({
  name: shortText(60),
  description: shortText(180),
  fields: z.array(z.object({
    name: shortText(60),
    type: z.enum(['id', 'string', 'text', 'number', 'boolean', 'date', 'enum']),
    required: z.boolean(),
    description: shortText(180),
    example: z.string().max(120).optional(),
  })).min(1).max(20),
  reason: shortText(240),
});
const routeSchema = z.object({ path: z.string().startsWith('/').max(120), screen: shortText(60), purpose: shortText(180) });
const apiSchema = z.object({
  method: z.enum(['GET', 'POST', 'PATCH', 'PUT', 'DELETE']),
  path: z.string().startsWith('/').max(120),
  purpose: shortText(180),
  request: z.array(shortText(120)).max(12),
  response: z.array(shortText(120)).max(12),
  statusCodes: z.array(z.number().int().min(100).max(599)).min(1).max(8),
});
const decisionSchema = z.object({
  choice: shortText(120),
  reason: shortText(240),
  tradeoff: shortText(240),
  revisitWhen: shortText(180),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export type ProjectBlueprint = {
  schemaVersion: 2;
  project: { name: string; slug: string; description: string; goalId: ProjectIdea['goalId']; level: ProjectIdea['level'] };
  requirements: {
    problem: string; targetUsers: string[]; coreFeatures: string[]; constraints: string[];
    scope: { mustHave: string[]; later: string[]; verticalSlice: string };
    userStories: { role: string; action: string; benefit: string; acceptance: string }[];
  };
  architecture: {
    stack: string[]; stackProfile: 'starter' | 'balanced';
    entities: z.infer<typeof entitySchema>[];
    screens: { name: string; purpose: string }[];
    routes: z.infer<typeof routeSchema>[];
    apiEndpoints: z.infer<typeof apiSchema>[];
    dataFlow: string[]; folderMap: string[];
    decisions: z.infer<typeof decisionSchema>[];
  };
  acceptanceCriteria: { id: string; criterion: string; verification: string }[];
  milestones: { id: string; title: string; outcome: string; why: string; dependsOn: string[] }[];
  createdAt: string;
};

export const projectBlueprintSchema = z.object({
  schemaVersion: z.literal(2),
  project: z.object({
    name: shortText(60), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(48),
    description: shortText(500), goalId: goalSchema, level: z.enum(['beginner', 'intermediate', 'advanced']),
  }),
  requirements: z.object({
    problem: shortText(240), targetUsers: z.array(shortText(100)).min(1).max(8),
    coreFeatures: textList, constraints: z.array(shortText(160)).max(6),
    scope: z.object({ mustHave: textList, later: z.array(shortText(160)).max(8), verticalSlice: shortText(240) }),
    userStories: z.array(z.object({ role: shortText(100), action: shortText(160), benefit: shortText(160), acceptance: shortText(200) })).min(1).max(8),
  }),
  architecture: z.object({
    stack: z.array(shortText(100)).min(1).max(10), stackProfile: z.enum(['starter', 'balanced']),
    entities: z.array(entitySchema).min(1).max(10),
    screens: z.array(z.object({ name: shortText(60), purpose: shortText(240) })).max(20),
    routes: z.array(routeSchema).max(30), apiEndpoints: z.array(apiSchema).max(40),
    dataFlow: z.array(shortText(240)).max(20), folderMap: z.array(shortText(180)).max(30),
    decisions: z.array(decisionSchema).min(1).max(20),
  }),
  acceptanceCriteria: z.array(z.object({ id: shortText(32), criterion: shortText(240), verification: shortText(240) })).min(1).max(30),
  milestones: z.array(z.object({ id: shortText(40), title: shortText(100), outcome: shortText(200), why: shortText(200), dependsOn: z.array(shortText(40)).max(8) })).min(1).max(12),
  createdAt: z.string().datetime(),
});

const legacyBlueprintSchema = z.object({
  schemaVersion: z.literal(1),
  project: z.object({ name: shortText(60), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(48), description: shortText(500), goalId: goalSchema, level: z.enum(['beginner', 'intermediate', 'advanced']) }),
  requirements: z.object({ problem: shortText(240), targetUsers: shortText(180), coreFeatures: textList, constraints: z.array(shortText(160)).max(6) }),
  architecture: z.object({
    stack: z.array(shortText(100)).min(1).max(10),
    entities: z.array(z.object({ name: shortText(60), fields: z.array(shortText(60)).max(20), reason: shortText(240) })).max(10),
    screens: z.array(z.object({ name: shortText(60), purpose: shortText(240) })).max(20),
    apiEndpoints: z.array(z.object({ method: z.enum(['GET', 'POST', 'PATCH', 'PUT', 'DELETE']), path: z.string().startsWith('/').max(120), purpose: shortText(180) })).max(40),
    dataFlow: z.array(shortText(240)).max(20), folderMap: z.array(shortText(180)).max(30),
    decisions: z.array(z.object({ choice: shortText(120), reason: shortText(240) })).max(20),
  }),
  acceptanceCriteria: z.array(shortText(240)).min(1).max(30), createdAt: z.string().datetime(),
});

const stackByGoal: Record<ProjectIdea['goalId'], string[]> = {
  'fullstack-crud': ['Next.js App Router', 'React + TypeScript', 'NestJS REST API'],
  'frontend-product': ['Next.js App Router', 'React + TypeScript', 'CSS tokens + responsive layout'],
  'backend-api': ['NestJS', 'TypeScript', 'REST + OpenAPI'],
  'secure-app': ['Next.js', 'NestJS', 'Server-managed session', 'Authorization guard'],
  'reliable-workflow': ['NestJS', 'TypeScript', 'State machine thuần', 'Vitest'],
};

function toSlug(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'new-project';
}
function inferEntityName(features: string[]) {
  const first = features[0]?.toLowerCase() ?? '';
  if (first.includes('sách') || first.includes('book')) return 'Book';
  if (first.includes('công việc') || first.includes('task')) return 'Task';
  if (first.includes('sản phẩm') || first.includes('product')) return 'Product';
  return 'Item';
}
function humanize(value: string) { return value.replace(/^[A-Z]/, (letter) => letter.toLowerCase()); }

export function buildProjectBlueprint(input: unknown): ProjectBlueprint {
  const idea = projectIdeaSchema.parse(input);
  const entityName = inferEntityName(idea.coreFeatures);
  const backend = idea.goalId !== 'frontend-product';
  const fullstack = idea.goalId === 'fullstack-crud';
  const screens = fullstack || idea.goalId === 'frontend-product'
    ? [
        { name: 'Dashboard', purpose: 'Tổng quan và lối vào chức năng chính.' },
        { name: `${entityName}List`, purpose: 'Hiển thị, tìm kiếm và lọc dữ liệu.' },
        { name: `${entityName}Form`, purpose: 'Tạo hoặc chỉnh sửa dữ liệu có validation.' },
      ]
    : [{ name: 'API Explorer', purpose: 'Tài liệu hóa và thử endpoint.' }];
  const apiEndpoints = backend ? [
    { method: 'GET' as const, path: '/api/items', purpose: 'Đọc danh sách resource.', request: ['query: page (optional)', 'query: search (optional)'], response: ['items: Item[]', 'total: number'], statusCodes: [200] },
    { method: 'POST' as const, path: '/api/items', purpose: 'Tạo resource sau validation.', request: ['title: string', 'description: string'], response: ['item: Item'], statusCodes: [201, 400] },
    { method: 'PATCH' as const, path: '/api/items/:id', purpose: 'Cập nhật resource.', request: ['id: string', 'changed fields'], response: ['item: Item'], statusCodes: [200, 400, 404] },
    { method: 'DELETE' as const, path: '/api/items/:id', purpose: 'Xóa resource.', request: ['id: string'], response: ['success: boolean'], statusCodes: [204, 404] },
  ] : [];
  const criteria = [
    ['functional-create', 'Người dùng tạo được một mục dữ liệu hợp lệ.', 'Tạo mới qua form hoặc POST và đọc lại danh sách.'],
    ['validation', 'Dữ liệu không hợp lệ bị từ chối và có hướng dẫn sửa.', 'Gửi title rỗng; UI/API trả lỗi validation rõ ràng.'],
    ['feedback', 'Loading, empty, success và error đều có giao diện.', 'Kiểm tra lần lượt trạng thái tải, danh sách rỗng và lỗi giả lập.'],
    ['quality', 'Project vượt qua lint, typecheck, test và build.', 'Chạy scripts kiểm tra trong README.'],
  ];
  const blueprint: ProjectBlueprint = {
    schemaVersion: 2,
    project: { name: idea.name, slug: toSlug(idea.name), description: idea.description, goalId: idea.goalId, level: idea.level },
    requirements: {
      problem: idea.problem, targetUsers: [idea.targetUsers], coreFeatures: idea.coreFeatures, constraints: idea.constraints,
      scope: { mustHave: idea.coreFeatures.slice(0, 3), later: idea.coreFeatures.slice(3), verticalSlice: `Người dùng tạo một ${entityName.toLowerCase()} hợp lệ, xem nó trong danh sách và nhận phản hồi rõ ràng.` },
      userStories: idea.coreFeatures.map((feature, index) => ({ role: idea.targetUsers, action: feature, benefit: 'hoàn thành mục tiêu mà không cần thao tác thủ công rời rạc', acceptance: index === 0 ? 'Thao tác thành công và dữ liệu xuất hiện trong danh sách.' : 'Thao tác có kết quả quan sát được và lỗi được giải thích.' })),
    },
    architecture: {
      stack: stackByGoal[idea.goalId], stackProfile: 'starter',
      entities: [{
        name: entityName, description: `Đại diện cho một ${entityName.toLowerCase()} trong ứng dụng.`,
        fields: [
          { name: 'id', type: 'id', required: true, description: 'Định danh duy nhất.', example: 'item_123' },
          { name: 'title', type: 'string', required: true, description: 'Tên hiển thị.', example: 'Clean Code' },
          { name: 'description', type: 'text', required: false, description: 'Thông tin bổ sung.' },
          { name: 'createdAt', type: 'date', required: true, description: 'Thời điểm tạo.' },
          { name: 'updatedAt', type: 'date', required: true, description: 'Lần cập nhật gần nhất.' },
        ],
        reason: 'Một entity chính giúp học trọn vòng đời dữ liệu trước khi thêm quan hệ và độ phức tạp.',
      }],
      screens,
      routes: screens.map((screen, index) => ({ path: index === 0 ? '/' : `/${humanize(screen.name)}`, screen: screen.name, purpose: screen.purpose })),
      apiEndpoints,
      dataFlow: backend
        ? ['Browser render route và component.', 'Component gọi typed API client với input đã validate.', 'Controller nhận HTTP request và DTO kiểm tra shape dữ liệu.', 'Service thực hiện use case; repository quản lý cách lưu dữ liệu.', 'Response/status code được UI chuyển thành success hoặc error state.']
        : ['Browser tải route và render component.', 'Component nhận thao tác và kiểm tra input.', 'Data layer cập nhật dữ liệu mẫu/local state.', 'UI phản ánh kết quả và empty/error/success state.'],
      folderMap: [
        'apps/web/src/app/ — route và page composition',
        'apps/web/src/components/ — UI theo feature',
        'apps/web/src/lib/ — schema, types, API client và helper',
        ...(backend ? ['apps/api/src/items/ — module, controller, service và repository'] : []),
        'docs/ — hướng dẫn chạy, kiến trúc và verify',
      ],
      decisions: [
        { choice: 'Bắt đầu với một entity chính', reason: 'Giảm số khái niệm phải học cùng lúc và giúp hoàn thành vertical slice sớm.', tradeoff: 'Chưa mô hình hóa quan hệ phức tạp hoặc nhiều vai trò.', revisitWhen: 'Khi feature bắt buộc cần liên kết nhiều loại dữ liệu.', level: 'beginner' },
        { choice: 'Tách UI, validation và business logic', reason: 'Mỗi lớp có một trách nhiệm, dễ đọc và test độc lập.', tradeoff: 'Có thêm file và bước điều hướng giữa các lớp.', revisitWhen: 'Không nên gộp lại; chỉ đơn giản hóa cấu trúc khi prototype cực nhỏ.', level: 'beginner' },
        { choice: backend ? 'Dùng REST API có contract' : 'Giữ data layer trong frontend ở vertical slice đầu', reason: backend ? 'Tách client/server và giúp học HTTP, DTO, service.' : 'Tránh dựng backend khi bài toán chưa cần trao đổi dữ liệu qua mạng.', tradeoff: backend ? 'Cần chạy hai app và xử lý lỗi mạng.' : 'Chưa có chia sẻ dữ liệu giữa nhiều thiết bị.', revisitWhen: 'Khi có nhiều client, dữ liệu dùng chung hoặc yêu cầu phân quyền.', level: 'intermediate' },
        { choice: 'Chưa bật database/authentication mặc định', reason: 'Giảm setup ban đầu; tập trung vào chức năng cốt lõi trước.', tradeoff: 'Starter chưa phù hợp dữ liệu lâu dài hay người dùng thật.', revisitWhen: 'Khi cần persistence bền vững, multi-user hoặc quyền truy cập.', level: 'beginner' },
      ],
    },
    acceptanceCriteria: criteria.map(([id, criterion, verification]) => ({ id, criterion, verification })),
    milestones: [
      { id: 'scope', title: 'Scope và domain model', outcome: 'Xác định được chức năng đầu tiên và cấu trúc dữ liệu.', why: 'Chốt phạm vi trước khi code giúp tránh xây sai thứ không cần.', dependsOn: [] },
      { id: 'ui-slice', title: 'Vertical slice giao diện', outcome: 'Một màn hình hiển thị và tạo được entity mẫu.', why: 'Có kết quả nhìn thấy sớm giúp kiểm chứng yêu cầu.', dependsOn: ['scope'] },
      ...(backend ? [{ id: 'api-contract', title: 'API contract và service', outcome: 'Client gọi API và nhận response có cấu trúc.', why: 'Contract rõ giúp frontend/backend phát triển độc lập.', dependsOn: ['ui-slice'] }] : []),
      { id: 'quality', title: 'Validation và quality checks', outcome: 'Lỗi đầu vào được xử lý và kiểm tra tự động chạy.', why: 'Kiểm tra sớm ngăn lỗi nhỏ tích tụ.', dependsOn: [backend ? 'api-contract' : 'ui-slice'] },
    ],
    createdAt: new Date().toISOString(),
  };
  return projectBlueprintSchema.parse(blueprint);
}

export function parseProjectBlueprint(input: unknown): ProjectBlueprint | null {
  const current = projectBlueprintSchema.safeParse(input);
  if (current.success) return current.data;
  const legacy = legacyBlueprintSchema.safeParse(input);
  if (!legacy.success) return null;
  const old = legacy.data;
  try {
    const migrated = buildProjectBlueprint({
      name: old.project.name, description: old.project.description, goalId: old.project.goalId,
      targetUsers: old.requirements.targetUsers, problem: old.requirements.problem,
      coreFeatures: old.requirements.coreFeatures, constraints: old.requirements.constraints,
      level: old.project.level,
    });
    return projectBlueprintSchema.parse({ ...migrated, createdAt: old.createdAt });
  } catch { return null; }
}
