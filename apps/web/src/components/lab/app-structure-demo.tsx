'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

const files = [
  { path: 'package.json (root)', role: 'Khai báo script chung, dependency workspace và quy định package manager.', when: 'Dùng khi muốn chạy các app cùng lúc hoặc thêm lệnh dùng chung.', code: '"scripts": {\n  "dev": "pnpm --parallel --filter web --filter api run dev"\n}' },
  { path: 'apps/web/src/app/layout.tsx', role: 'Root layout: html/body, CSS chung và khung giao diện dùng lại.', when: 'Dùng khi phần giao diện cần xuất hiện trên nhiều trang.', code: 'export default function RootLayout({ children }) {\n  return <html lang="vi"><body>\n    <SiteHeader />\n    <main>{children}</main>\n  </body></html>;\n}' },
  { path: 'apps/web/src/app/page.tsx', role: 'Nội dung route trang chủ; framework dùng default export để render.', when: 'Muốn sửa nội dung trang đầu tiên, bắt đầu đọc file này.', code: 'export default function HomePage() {\n  return <h1>Thư viện sách của tôi</h1>;\n}' },
  { path: 'apps/web/src/components/', role: 'Các phần giao diện được import vào page hoặc component khác.', when: 'Tách component khi phần UI có trách nhiệm rõ hoặc cần dùng lại.', code: 'export function Greeting({ name }) {\n  return <p>Xin chào {name}</p>;\n}' },
  { path: 'apps/web/src/features/books/', role: 'Gom API adapter, query options và mapper theo tính năng sách.', when: 'Đây là cách tổ chức tùy chọn; framework không bắt buộc có folder features.', code: 'features/books/\n  books-api.ts    // HTTP request\n  book-queries.ts // query key + queryFn\n  book-model.ts   // DTO → dữ liệu UI' },
  { path: 'apps/web/src/lib/api.ts', role: 'Helper HTTP dùng chung: gửi request, đọc response và xử lý HTTP lỗi.', when: 'Tập trung xử lý chung để các màn hình không phải tự viết lại.', code: 'const response = await fetch("/api/books");\nif (!response.ok) throw new Error("HTTP " + response.status);\nreturn response.json();' },
  { path: 'apps/web/next.config.ts', role: 'Cấu hình Next; có thể thiết lập proxy/rewrite tới API.', when: 'Dùng khi muốn browser gọi API qua cùng origin với frontend.', code: '// Browser gọi: /api/books\n// Next chuyển request tới backend /books\n// Đây là HTTP proxy, không phải import code backend vào React.' },
  { path: 'apps/api/src/main.ts', role: 'Entrypoint Nest: tạo application và mở HTTP server.', when: 'Đọc để hiểu API được khởi động như thế nào.', code: 'const app = await NestFactory.create(AppModule);\nawait app.listen(process.env.PORT ?? 3001);' },
  { path: 'apps/api/src/app.module.ts', role: 'Module gốc, gom các module tính năng.', when: 'Thêm tính năng API thì đăng ký module của nó ở đây.', code: '@Module({ imports: [BooksModule] })\nexport class AppModule {}' },
  { path: 'apps/api/src/books/books.controller.ts', role: 'Nhận HTTP request và ánh xạ endpoint tới service.', when: 'Tìm endpoint GET/POST bắt đầu tại controller.', code: '@Controller("books")\nexport class BooksController {\n  constructor(private readonly books: BooksService) {}\n  @Get() list() { return this.books.findAll(); }\n}' },
  { path: 'apps/api/src/books/books.service.ts', role: 'Xử lý quy tắc và kiểm tra dữ liệu, sau đó gọi repository.', when: 'Không đặt mọi quy tắc vào controller hoặc component frontend.', code: 'create(input) {\n  const valid = this.validate(input);\n  return this.books.create(valid);\n}' },
  { path: 'apps/api/src/books/books.repository.ts', role: 'Lưu và đọc dữ liệu; implementation có thể là in-memory hoặc database adapter.', when: 'Dùng khi cần thay đổi cách lưu mà không viết lại controller.', code: 'findAll() {\n  return this.storage.findMany();\n}' },
  { path: 'apps/api/src/books/books.dto.ts', role: 'Định nghĩa request/response và mô tả API contract.', when: 'Frontend có thể sinh TypeScript types từ schema API.', code: 'export class BookDto {\n  @ApiProperty() id!: string;\n  @ApiProperty() title!: string;\n}' },
];

const tree = `my-project/                   # Một workspace, nhiều ứng dụng
├── package.json               # Script chung
├── pnpm-workspace.yaml        # Khai báo workspace
├── apps/
│   ├── web/                   # Next.js frontend
│   │   ├── package.json
│   │   ├── next.config.ts
│   │   └── src/
│   │       ├── app/           # Route và layout (quy ước framework)
│   │       ├── components/    # UI có thể dùng lại
│   │       ├── features/      # Tổ chức theo tính năng (tùy chọn)
│   │       └── lib/           # Helper dùng chung
│   └── api/                   # NestJS backend
│       ├── package.json
│       └── src/
│           ├── main.ts        # Khởi động server
│           ├── app.module.ts  # Module gốc
│           └── books/         # Controller/service/DTO/repository
└── docs/                      # Tài liệu API và quyết định kỹ thuật`;

export function AppStructureDemo() {
  const [selected, setSelected] = useState(files[1]);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Hai ứng dụng, hai nhiệm vụ</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Trong ví dụ này, Next.js lo giao diện còn NestJS cung cấp API. Hai app giao tiếp qua HTTP; chúng không chia sẻ state chỉ vì nằm trong cùng workspace.</p>
      </div>
      <pre tabIndex={0} aria-label="Cây thư mục ví dụ Next.js và NestJS" className="overflow-x-auto rounded-lg bg-background p-4 text-xs leading-6"><code>{tree}</code></pre>
      <section className="space-y-4">
        <h3 className="font-semibold">Chọn một file để hiểu vai trò của nó</h3>
        <div className="flex flex-wrap gap-2">
          {files.map((file) => <Button key={file.path} variant={selected.path === file.path ? 'default' : 'outline'} size="sm" aria-pressed={selected.path === file.path} onClick={() => setSelected(file)}>{file.path}</Button>)}
        </div>
        <article className="space-y-3 rounded-xl border bg-background p-4" aria-live="polite">
          <p className="break-words font-mono text-xs text-primary">{selected.path}</p>
          <p className="text-sm leading-relaxed">{selected.role}</p>
          <p className="text-sm text-muted-foreground">{selected.when}</p>
          <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-card p-4 text-xs leading-6"><code>{selected.code}</code></pre>
        </article>
      </section>
      <section className="space-y-4">
        <h3 className="font-semibold">Một lần tải danh sách sách đi qua đâu?</h3>
        <ol className="grid gap-3 text-sm sm:grid-cols-2">
          {['1. Browser hiển thị trang danh sách sách.', '2. Frontend gọi API adapter → /api/books.', '3. Next chuyển HTTP request tới backend /books.', '4. Controller → service → repository đọc dữ liệu.', '5. Backend trả JSON; frontend cập nhật cache.', '6. React render danh sách trong browser.'].map((step) => <li key={step} className="rounded-lg border bg-background p-4">{step}</li>)}
        </ol>
      </section>
      <LearningInfo title="Quy ước framework và lựa chọn tổ chức" source="src/app/ · src/main.ts · src/books/">
        <p>Next dùng các tên file đặc biệt như page.tsx/layout.tsx để routing hoạt động. components/features/lib là lựa chọn tổ chức, không phải tên folder bắt buộc. Nest khởi động ở main.ts và đăng ký controller/provider qua module; tên thư mục không tự tạo endpoint.</p>
        <p>Mỗi app có thể giữ dependency/script riêng; workspace giúp quản lý chung. TypeScript kiểm tra kiểu, còn cấu hình môi trường cần được giữ ở server. Không import secret hoặc business logic backend vào Client Component.</p>
      </LearningInfo>
    </div>
  );
}
