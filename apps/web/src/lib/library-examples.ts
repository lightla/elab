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
};
