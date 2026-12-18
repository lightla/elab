import type { ProjectPath, ProjectMilestone } from './project-paths';
import type { GeneratedProjectFile } from './project-generator';

const fileHints: Record<string, string[]> = {
  scope: ['README.md', 'project-blueprint.json', 'package.json', 'pnpm-workspace.yaml'],
  'api-shape': ['project-blueprint.json', 'apps/api/src/items/items.controller.ts'],
  'api-contract': ['apps/api/src/items/items.controller.ts', 'apps/api/src/items/items.service.ts'],
  'nestjs-structure': ['apps/api/src/app.module.ts', 'apps/api/src/items/items.module.ts', 'apps/api/src/items/items.service.ts'],
  validation: ['apps/api/src/items/items.controller.ts', 'apps/api/src/items/items.service.ts'],
  openapi: ['apps/api/package.json', 'apps/api/src/items/items.controller.ts'],
  'api-tests': ['apps/api/src/items/items.service.ts'],
  'ui-list': ['apps/web/src/app/page.tsx', 'apps/web/src/app/globals.css'],
  layout: ['apps/web/src/app/page.tsx', 'apps/web/src/app/globals.css'],
  components: ['apps/web/src/app/page.tsx'],
  form: ['apps/web/src/app/page.tsx'],
  'forms-routing': ['apps/web/src/app/page.tsx'],
  feedback: ['apps/web/src/app/page.tsx'],
  'frontend-quality': ['apps/web/src/app/page.tsx', 'apps/web/package.json'],
  'frontend-tests': ['apps/web/package.json'],
  'connect-crud': ['apps/web/src/app/page.tsx', 'apps/api/src/items/items.controller.ts', 'apps/api/src/items/items.service.ts'],
  quality: ['apps/web/package.json', 'apps/api/package.json'],
  'frontend-security': ['apps/web/src/app/page.tsx', 'apps/api/src/items/items.controller.ts'],
  'auth-boundary': ['apps/api/src/main.ts', 'apps/api/src/app.module.ts'],
  session: ['apps/api/src/main.ts', 'apps/api/src/app.module.ts'],
  authorization: ['apps/api/src/items/items.controller.ts'],
  'security-tests': ['apps/api/package.json'],
  'workflow-contract': ['project-blueprint.json', 'apps/api/src/items/items.service.ts'],
  'backend-boundary': ['apps/api/src/items/items.module.ts', 'apps/api/src/items/items.service.ts'],
  'ui-states': ['apps/web/src/app/page.tsx'],
  'failure-testing': ['apps/api/src/items/items.service.ts'],
  'operational-review': ['README.md', 'project-blueprint.json'],
};

export type ProjectExecutionStep = {
  id: string;
  title: string;
  outcome: string;
  why: string;
  filePaths: string[];
  lessonSlugs: string[];
  verify: string;
  verifyCommand: string;
  pitfalls: string[];
  instructions: string[];
  actions: string[];
  codeDiff: string;
  expectedResult: string[];
  nextStep: string;
};

const apiMilestones = new Set(['api-shape', 'api-contract', 'nestjs-structure', 'validation', 'openapi', 'api-tests', 'connect-crud', 'quality', 'auth-boundary', 'session', 'authorization', 'security-tests', 'workflow-contract', 'backend-boundary', 'failure-testing']);

function codeExample(milestone: ProjectMilestone) {
  if (['ui-list', 'layout', 'components'].includes(milestone.id)) return `+type Book = { id: string; title: string };\n+const books: Book[] = [{ id: 'book-1', title: 'Clean Code' }];\n+function BookList() {\n+  return <ul>{books.map((book) => <li key={book.id}>{book.title}</li>)}</ul>;\n+}`;
  if (['form', 'forms-routing'].includes(milestone.id)) return `+<form onSubmit={handleSubmit}>\n+  <label htmlFor="title">Tên sách</label>\n+  <input id="title" name="title" required maxLength={120} />\n+  <button type="submit">Lưu</button>\n+</form>`;
  if (['api-shape', 'api-contract', 'nestjs-structure', 'connect-crud'].includes(milestone.id)) return `+@Controller('books')\n+export class BooksController {\n+  constructor(private readonly books: BooksService) {}\n+  @Get() list() { return this.books.list(); }\n+  @Post() create(@Body() input: CreateBookDto) { return this.books.create(input); }\n+}`;
  if (['workflow-contract', 'backend-boundary', 'failure-testing', 'ui-states'].includes(milestone.id)) return `+type JobStatus = 'pending' | 'running' | 'succeeded' | 'failed';\n+type Job = { id: string; status: JobStatus; attempts: number };\n+function canRetry(job: Job) {\n+  return job.status === 'failed' && job.attempts < 3;\n+}`;
  if (['auth-boundary', 'session', 'authorization', 'security-tests', 'frontend-security'].includes(milestone.id)) return `+// Quyền phải được kiểm tra ở server cho từng request.\n+@UseGuards(SessionGuard, PermissionGuard)\n+@Get('private-data')\n+readPrivateData() { return this.service.readForCurrentUser(); }`;
  if (['validation', 'openapi'].includes(milestone.id)) return `+export class CreateBookDto {\n+  @IsString()\n+  @Length(1, 120)\n+  title!: string;\n+}`;
  if (['quality', 'frontend-quality', 'frontend-tests', 'api-tests'].includes(milestone.id)) return `+it('rejects an empty title', () => {\n+  expect(() => createBook({ title: '' })).toThrow();\n+});`;
  if (['feedback', 'failure-testing'].includes(milestone.id)) return `+if (status === 'loading') return <p role="status">Đang tải…</p>;\n+if (status === 'error') return <button onClick={retry}>Thử lại</button>;\n+return <BookList books={books} />;`;
  return `+// Hoàn thành một thay đổi nhỏ, có thể kiểm tra độc lập.\n+// Giữ input, output và trách nhiệm của module rõ ràng.\n+export function runStep(input: string) {\n+  return input.trim();\n+}`;
}

export function buildMilestoneExecutionDetails(milestone: ProjectMilestone, path: ProjectPath, files: GeneratedProjectFile[] = []): ProjectExecutionStep {
  const available = new Set(files.map((file) => file.path));
  const hinted = fileHints[milestone.id] ?? [];
  const filtered = hinted.filter((filePath) => available.has(filePath));
  const filePaths = filtered.length ? filtered : hinted.length ? hinted : ['README.md', 'apps/web/src/app/page.tsx'];
  const apiStep = apiMilestones.has(milestone.id);
  const verifyCommand = apiStep ? 'pnpm --filter api build' : 'pnpm --filter web build';
  const nextMilestone = path.milestones[path.milestones.findIndex((item) => item.id === milestone.id) + 1];
  return {
    id: milestone.id,
    title: milestone.title,
    outcome: milestone.outcome,
    why: milestone.why,
    filePaths,
    lessonSlugs: milestone.lessonSlugs,
    verify: milestone.verify,
    verifyCommand,
    pitfalls: milestone.pitfalls,
    instructions: [
      'Đọc lại đầu ra cần đạt và mở Blueprint/README để hiểu phạm vi; chỉ làm phần MVP của chặng này.',
      'Mở các file được gợi ý. Tìm component, controller hoặc service đang sở hữu trách nhiệm liên quan trước khi sửa.',
      'Thực hiện từng thay đổi nhỏ, giữ type rõ ràng và không đưa secret/dữ liệu thật vào source.',
      'Chạy lệnh kiểm tra, sau đó thử cả trường hợp thành công và ít nhất một trường hợp lỗi/biên.',
    ],
    actions: milestone.steps,
    codeDiff: codeExample(milestone),
    expectedResult: [milestone.outcome, milestone.verify, 'Không phát sinh lỗi TypeScript hoặc lỗi runtime ở luồng vừa thay đổi.'],
    nextStep: nextMilestone ? `Khi đã verify và ghi nhận kết quả, chuyển sang “${nextMilestone.title}”: ${nextMilestone.outcome}` : 'Rà soát lại acceptance criteria, chạy toàn bộ test/lint/typecheck/build và ghi lại giới hạn còn tồn tại.',
  };
}

export function buildProjectExecutionGuide(path: ProjectPath, files: GeneratedProjectFile[]): ProjectExecutionStep[] {
  return path.milestones.map((milestone) => buildMilestoneExecutionDetails(milestone, path, files));
}
