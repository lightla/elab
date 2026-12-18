export const libraryExamples: Record<string, string> = {
  nuqs: `const [q, setQ] = useQueryState('q', parseAsString.withDefault(''));
// setQ('react') → ?q=react; setQ(null) xóa filter.`,
  Sonner: `toast.promise(saveToApi(), {
  loading: 'Đang lưu…', success: 'Đã lưu', error: 'Thất bại',
}); // Demo trong bài mô phỏng Promise, không ghi server.`,
  'Feature-first & queryOptions': `features/books/books-api.ts    // HTTP adapter
features/books/book-model.ts   // DTO → UI
features/books/book-queries.ts // Query key + queryFn`,
  'React + Next.js': `// app/hello/page.tsx → /hello
export default function HelloPage() {
  return <h1>Xin chào</h1>;
}`,
  'React Hook Form': `const { register, handleSubmit } = useForm();
<form onSubmit={handleSubmit(onSubmit)}>
  <Input {...register('name')} />
  <Button type="submit">Gửi</Button>
</form>`,
  'Zod + resolvers': `const schema = z.object({ name: z.string().trim().min(2) });
useForm({ resolver: zodResolver(schema) });
// Schema errors → formState.errors`,
  'TanStack Query': `useQuery({
  queryKey: ['books'],
  queryFn: ({ signal }) => api('/books', { signal }),
});
// Mutation xong → invalidateQueries`,
  'Base UI + shadcn/ui': `<Button variant="outline" size="sm">Đọc code</Button>
// components/ui/button.tsx dùng Base UI primitive.`,
  'Tailwind + cva + cn': `<section className="rounded-xl border bg-card p-6">
  <h2 className="text-lg font-semibold">Nội dung</h2>
</section>
// cn ghép class, cva lo variant của Button.`,
  'Lucide + tw-animate-css': `import { Info } from 'lucide-react';
<Info size={18} aria-hidden="true" />
// Icon trang trí ẩn khỏi screen reader.`,
  'NestJS + Express': `@Controller('books')
class BooksController {
  constructor(private readonly service: BooksService) {}
  @Get() list() { return this.service.findAll(); }
}`,
  'Swagger + openapi-typescript': `pnpm api:generate
// Trong frontend:
type Book = components['schemas']['BookDto'];`,
  'Prisma + PostgreSQL': `pnpm db:up
pnpm --filter api db:generate
// Chuẩn bị cho DB; CRUD demo hiện dùng in-memory.`,
  'TypeScript, ESLint, Vitest & Oxlint': `pnpm --filter web lint
pnpm --filter api test
pnpm build
// Các lớp kiểm tra khác nhau, thêm kiểm tra browser.`,
  'S3 Presigned Upload': `const url = await s3.getSignedUrl(new PutObjectCommand({ Bucket, Key }), { expiresIn: 60 });
// Browser PUT thẳng lên S3 bằng url này, file không qua RAM API.`,
  'Middleware + Guard (Auth & Tenant)': `@UseGuards(JwtAuthGuard, TenantRoleGuard, IpAccessGuard)
@Get('items') list() { return this.service.findAll(); }
// Edge Middleware check cookie -> Interceptor gắn Bearer + x-tenant-code -> Guard khóa quyền.`,
  'CQRS + Queue + Realtime': `await this.commandService.publishAsync(new CreateItemCommand(dto));
// Event Store -> Queue (SQS) -> Read Model (SQL) -> Push WebSocket/SSE.`,
  'AWS CDK + LocalStack (IaC)': `new HttpApi(this, 'Api', { defaultAuthorizer });
// Định nghĩa API Gateway, S3, SQS, Cognito bằng code; chạy giả lập local qua Docker.`,
  'Healthcheck, Log & WAF': `@Get('health') check() { return { status: 'ok', uptime: process.uptime() }; }
// Kết hợp JSON log có cấu trúc và WAF/Throttle chặn spam ở cổng vào.`,
  'Async Batch Import / Export (202 Job)': `@Post('imports')
@HttpCode(202)
async startImport(@Body() dto: StartImportDto) {
  const jobId = await this.queue.enqueueChunks(dto.fileKey, 250);
  return { status: 'accepted', jobId };
}
// Trả về 202 Job ID ngay; worker xử lý từng chunk và trả báo cáo dòng lỗi.`,
  'Public Token & HMAC Rotation': `// Token qua POST body + no-store (tránh lộ URL log), verify HMAC bằng timingSafeEqual
const ok = crypto.timingSafeEqual(expectedSig, actualSig);
// Xoay key theo kid + active + graceUntil để không đứt phiên đang chạy.`,
  'Raw-Body Webhook & Origin Hardening': `// Verify chữ ký trên rawBuffer (không dùng JSON đã parse), chống trùng bằng eventId
const valid = verifyHmac(rawBodyBuffer, headerSig);
// CloudFront gắn X-Origin-Verify + WAF trước API Gateway để chặn gọi thẳng.`,
  'JIT Auth Migration & Identity Lifecycle': `// Lần login đầu: verify hash cũ bằng timingSafeEqual -> tạo user trên Cognito (lỗi thì rollback)
if (crypto.timingSafeEqual(oldHash, inputHash)) await provisionUserAndRollbackOnFail(dto);`,
  'Edge Routing & Cookie Cleanup': `// Middleware đọc x-forwarded-host khi chạy sau proxy; logout xóa cả cookie Secure & non-Secure
res.cookies.set(name, '', { maxAge: 0, path: '/', secure: isHttps });`,
  'CI/CD OIDC & Architecture Gate': `# GitHub/GitLab OIDC lấy credential tạm từ AWS (không lưu AWS_SECRET_ACCESS_KEY cứng)
permissions: { id-token: write, contents: read }
# Chạy depcruise + ast-grep + Trivy trước khi build & deploy.`,
};
