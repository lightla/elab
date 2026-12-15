'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

const files = [
  { path: 'package.json (root)', app: 'workspace', role: 'Script chạy các app, dependency workspace và quy định package manager.', when: 'Chạy pnpm dev từ root để khởi động cả web và API.', code: '"scripts": {\n  "dev": "pnpm --parallel --filter web --filter api run dev"\n}\n// Bản thực tế còn giải phóng port trước khi chạy.' },
  { path: 'apps/web/src/app/layout.tsx', app: 'web', role: 'Root layout: html/body, CSS chung, font, header và sidebar.', when: 'Dùng khi phần giao diện cần xuất hiện trên nhiều trang.', code: 'export default function RootLayout({ children }) {\n  return <html lang="vi"><body>\n    <SiteHeader />\n    <main>{children}</main>\n  </body></html>;\n}' },
  { path: 'apps/web/src/app/page.tsx', app: 'web', role: 'Nội dung route /; Next tự lấy default export để render.', when: 'Muốn sửa trang đầu tiên, bắt đầu đọc file này.', code: 'export default function HomePage() {\n  return <h1>Xin chào Lab</h1>;\n}' },
  { path: 'apps/web/src/components/', app: 'web', role: 'Các phần UI được import vào page hoặc component khác.', when: 'Một phần UI có trách nhiệm rõ hoặc cần dùng lại thì tách component.', code: 'export function Greeting({ name }) {\n  return <p>Xin chào {name}</p>;\n}\n// Page dùng: <Greeting name="Bạn" />' },
  { path: 'apps/web/src/features/notes/', app: 'web', role: 'Gom API adapter, query options và mapper theo tính năng.', when: 'Đây là cách tổ chức của app, không phải folder Next bắt buộc phải có.', code: 'features/notes/\n  notes-api.ts   // HTTP request\n  note-queries.ts // key + queryFn\n  note-model.ts  // DTO → dữ liệu UI' },
  { path: 'apps/web/src/lib/api.ts', app: 'web', role: 'Helper HTTP dùng chung: fetch, đọc response, chuyển HTTP lỗi thành exception.', when: 'Tập trung xử lý chung, tránh viết lại kiểm tra status ở mỗi màn hình.', code: 'const response = await fetch("/api/lab/notes");\nif (!response.ok) throw new Error("HTTP " + response.status);\nreturn response.json();' },
  { path: 'apps/web/next.config.ts', app: 'web', role: 'Cấu hình Next; rewrite /api sang Nest trong Lab.', when: 'Browser gọi cùng origin với web; Next chuyển request đến API port 20482.', code: '// Browser: /api/lab/notes\n// Rewrite: http://127.0.0.1:20482/lab/notes\n// Đây là proxy HTTP, không phải import code Nest vào React.' },
  { path: 'apps/api/src/main.ts', app: 'api', role: 'Entrypoint Nest: tạo application, cấu hình Swagger và mở port.', when: 'Đọc để biết API được khởi động như thế nào.', code: 'const app = await NestFactory.create(AppModule);\nawait app.listen(20482);' },
  { path: 'apps/api/src/app.module.ts', app: 'api', role: 'Module gốc, gom các module tính năng.', when: 'Thêm tính năng API thì đăng ký module của nó ở đây.', code: '@Module({ imports: [AuthModule, LabModule, SampleModule] })\nexport class AppModule {}' },
  { path: 'apps/api/src/lab/lab.controller.ts', app: 'api', role: 'Nhận HTTP request và ánh xạ endpoint tới service.', when: 'Tìm endpoint GET/POST bắt đầu tại controller.', code: '@Controller("lab")\nexport class LabController {\n  constructor(private readonly lab: LabService) {}\n  @Get("notes") list() { return this.lab.findAll(); }\n}' },
  { path: 'apps/api/src/lab/lab.service.ts', app: 'api', role: 'Xử lý quy tắc và kiểm tra dữ liệu, gọi repository.', when: 'Không đặt mọi quy tắc vào controller hoặc component frontend.', code: 'create(input) {\n  const valid = this.validate(input, true);\n  return this.notes.create(valid);\n}\n// Đoạn rút gọn; bản đầy đủ còn gán giá trị mặc định.' },
  { path: 'apps/api/src/lab/notes.repository.ts', app: 'api', role: 'Lưu/đọc dữ liệu. Hiện là Map trong memory; sau này có thể thay adapter DB.', when: 'Restart API reset dữ liệu dù Docker PostgreSQL đang chạy.', code: 'private notes = new Map();\nfindAll() { return [...this.notes.values()]; }\n// Bản đầy đủ trả bản sao để bảo vệ state bên trong.' },
  { path: 'apps/api/src/lab/notes.dto.ts', app: 'api', role: 'Định nghĩa request/response và mô tả Swagger.', when: 'Frontend generate type từ schema, service vẫn phải validate runtime.', code: 'export class NoteDto {\n  @ApiProperty() id!: string;\n  @ApiProperty() title!: string;\n}' },
];
const tree = `lab/                          # Một repo, hai app
├── package.json              # Script chung: pnpm dev/build
├── pnpm-workspace.yaml       # Khai báo workspace apps/*
├── apps/
│   ├── web/                  # Next.js :20481
│   │   ├── package.json
│   │   ├── next.config.ts
│   │   ├── public/           # File tĩnh, ví dụ /icon.svg
│   │   └── src/
│   │       ├── app/          # Route và layout (quy ước Next)
│   │       ├── components/   # UI tái sử dụng (tự tổ chức)
│   │       ├── features/     # Theo tính năng (tự tổ chức)
│   │       └── lib/          # Helper dùng chung
│   └── api/                  # NestJS :20482
│       ├── package.json
│       └── src/
│           ├── main.ts       # Bootstrap server
│           ├── app.module.ts # Module gốc
│           ├── lab/          # Controller/service/DTO/repository
│           ├── auth/         # Cookie, session, guard
│           └── sample/       # Ví dụ cafe cũ
├── docs/                     # Tài liệu và schema OpenAPI
└── agent/                    # Plan/task để theo dõi công việc`;

export function AppStructureDemo() {
  // Chọn file là state UI cục bộ; không cần router/effect để đổi đoạn giải thích.
  const [selected, setSelected] = useState(files[1]);
  return <div className="space-y-6"><div><h2 className="text-lg font-semibold">Hai ứng dụng, hai nhiệm vụ</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Next.js có khả năng full-stack riêng, nhưng trong Lab này web lo giao diện còn Nest lo API. Hai app giao tiếp qua HTTP; chúng không chia sẻ state chỉ vì ở cùng repo.</p></div>
    <pre tabIndex={0} aria-label="Cây thư mục Next.js và NestJS" className="overflow-x-auto rounded-lg bg-background p-4 text-xs leading-6"><code>{tree}</code></pre>
    <section className="space-y-4"><h3 className="font-semibold">Bấm một file để biết đọc nó vì điều gì</h3><div className="flex flex-wrap gap-2">{files.map((file) => <Button key={file.path} variant={selected.path === file.path ? 'default' : 'outline'} size="sm" aria-pressed={selected.path === file.path} onClick={() => setSelected(file)}>{file.path.replace('apps/web/', 'web/').replace('apps/api/', 'api/')}</Button>)}</div><article className="space-y-3 rounded-xl border bg-background p-4" aria-live="polite"><p className="break-words font-mono text-xs text-primary">{selected.path}</p><p className="text-sm leading-relaxed">{selected.role}</p><p className="text-sm text-muted-foreground">{selected.when}</p><pre tabIndex={0} className="overflow-x-auto rounded-lg bg-card p-4 text-xs leading-6"><code>{selected.code}</code></pre></article></section>
    <section className="space-y-4"><h3 className="font-semibold">Một lần tải ghi chú đi qua đâu?</h3><ol className="grid gap-3 text-sm sm:grid-cols-2">{['1. Browser mở /learn/api, Next chọn page theo URL.', '2. NotesDemo gọi query → adapter → /api/lab/notes.', '3. Next rewrite chuyển HTTP tới Nest :20482/lab/notes.', '4. Controller → service → repository đọc memory.', '5. Nest trả JSON; React Query nhận dữ liệu và cache.', '6. React render danh sách trong browser.'].map((step) => <li key={step} className="rounded-lg border bg-background p-4">{step}</li>)}</ol></section>
    <LearningInfo title="Quy ước framework và lựa chọn của project" source="apps/web/src/app/ · apps/api/src/main.ts · apps/api/src/lab/"><p>Next yêu cầu các tên đặc biệt như page.tsx/layout.tsx để routing hoạt động. components/features/lib là lựa chọn tổ chức, không phải tên folder có phép thuật. Nest bắt đầu ở main.ts và đăng ký controller/provider qua module, không tạo endpoint bằng tên thư mục như Next.</p><p>package.json mỗi app giữ dependency/script riêng; pnpm workspace cho phép cài từ root. TypeScript kiểm tra kiểu, còn .env chứa cấu hình môi trường; không import secret từ API sang Client Component. Prisma/PostgreSQL là tầng lưu trữ tùy chọn, không phải frontend.</p></LearningInfo>
  </div>;
}
