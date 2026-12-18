import { structureExamples } from './structure-lesson';
import { fundamentalsExamples } from './fundamentals-examples';
import { practiceExamples } from './practice-examples';
import { webBasicsExamples } from './web-basics-examples';
import { renderingExamples } from './rendering-examples';
import { advancedHooksExamples } from './advanced-hooks-examples';
import { boundaryExamples } from './boundary-lessons';
export type Example = { title: string; code: string; explanation: string };
// Đoạn rút gọn để học từng ý; file source trong bài là bản chạy đầy đủ.
export const lessonExamples: Record<string, Example[]> = {
  structure: structureExamples,
  ...fundamentalsExamples,
  ...practiceExamples,
  ...webBasicsExamples,
  ...renderingExamples,
  ...advancedHooksExamples,
  ...boundaryExamples,
  architecture: [
    { title: '1. Route mỏng, tính năng có nơi riêng', code: `// Page chỉ chọn UI.
export default function Page() { return <NotesDemo />; }

// features/notes/notes-api.ts giữ cách gọi backend.
export function listNotes(signal) {
  return api('/lab/notes', { signal });
}`, explanation: 'Route không chứa hết logic form/query/mapping. Đổi HTTP client thì sửa adapter, không thay mọi màn hình.' },
    { title: '2. Mapper không fetch và không đổi DTO gốc', code: `export function toNoteCard(note) {
  return {
    ...note,
    statusLabel: note.completed ? 'Đã hoàn thành' : 'Đang học',
    preview: note.content.slice(0, 160),
  };
}`, explanation: 'Mapper chuyển dữ liệu server sang dữ liệu hiển thị. Demo chạy chính hàm trong features/notes/note-model.ts.' },
    { title: '3. Query options dùng lại', code: `export function noteListOptions(fail) {
  return queryOptions({
    queryKey: ['lab-notes', fail],
    queryFn: ({ signal }) => listNotes(fail, signal),
    select: notes => notes.map(toNoteCard),
  });
}
const notes = useQuery(noteListOptions(false));`, explanation: 'Bản đầy đủ nằm trong features/notes. Query key luôn chứa biến ảnh hưởng request; sau mutation invalidate theo prefix.' },
  ],
  'url-state': [
    { title: '1. Adapter nối nuqs với App Router', code: `import { NuqsAdapter } from 'nuqs/adapters/next/app';
<NuqsAdapter><UrlFilters /></NuqsAdapter>`, explanation: 'Ví dụ chỉ bọc bài này. App dùng URL state ở nhiều trang có thể bọc provider tại layout chung.' },
    { title: '2. Đổi state sẽ đổi query string', code: `const [filters, setFilters] = useQueryStates({
  q: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1),
}, { history: 'push' });

<Input value={filters.q} onChange={event =>
  setFilters({ q: event.target.value, page: 1 }, { history: 'replace' })
} />
// setFilters({ q: null, page: null }) xóa query params.`, explanation: 'URL là nguồn state, không thêm một useState q thứ hai để đồng bộ bằng effect. Bộ lọc không chứa dữ liệu bí mật.' },
  ],
  notifications: [
    { title: '1. Toaster là nơi hiển thị thông báo', code: `import { Toaster, toast } from 'sonner';

<Toaster closeButton />
<Button onClick={() => toast.info('Đây là thông báo')}>
  Hiện thông báo
</Button>`, explanation: 'Bản chạy dùng theme token xám xanh của giao diện thay nền trắng mặc định.' },
    { title: '2. Promise quyết định success hoặc error', code: `const request = saveToApi(values);
toast.promise(request, {
  loading: 'Đang lưu…', success: 'Đã lưu', error: 'Lưu thất bại',
});
await request;
// saveToApi là ví dụ. Demo hiện tại dùng Promise giả lập.`, explanation: 'Sonner không tự gọi server. Không báo success trước khi Promise resolve; vẫn giữ lỗi quan trọng trong nội dung trang.' },
  ],
  routing: [
    { title: '1. Một folder tạo ra một URL', code: `// src/app/hello/page.tsx → http://localhost:20481/hello
export default function HelloPage() {
  return <h1>Xin chào</h1>;
}

// Component thường phải import; file page.tsx do Next tự tìm.
// Tên HelloPage có thể đổi, nhưng phải default export.`, explanation: 'Tạo file này rồi truy cập /hello. Không cần khai báo một bảng router thủ công.' },
    { title: '2. Link chuyển trang, layout giữ khung', code: `// app/learn/[slug]/layout.tsx
export default function Layout({ children }) {
  return <LessonFrame>{children}</LessonFrame>;
}

// Page chỉ lo nội dung riêng. Link đổi children của layout.
<Link href="/learn/routing/examples/alpha">Mở Alpha</Link>`, explanation: 'Bộ đếm nằm trong LessonFrame. Đổi Alpha sang Beta chỉ thay page con nên state layout vẫn giữ.' },
    { title: '3. Đọc id từ URL trong Server Component', code: `// app/learn/[slug]/examples/[id]/page.tsx (rút gọn)
async function RouteContent({ params }) {
  const { id } = await params; // /examples/beta → "beta"
  return <h1>params.id = {id}</h1>;
}

// Bản đầy đủ đặt RouteContent bên trong Suspense
// để shell dùng chung không phải chờ đọc params.`, explanation: 'Thư mục [id] là chỗ nhận giá trị động. await đọc Promise params, không phải gọi API.' },
  ],
  components: [
    { title: '1. Component cha giữ dữ liệu', code: `'use client';
const [title, setTitle] = useState('Card của mình');

<Input value={title} onChange={(event) => setTitle(event.target.value)} />
<DemoCard title={title}>
  <p>Nội dung truyền qua children</p>
</DemoCard>`, explanation: 'Gõ vào Input → setTitle cập nhật state cha → React render lại → card nhận props title mới.' },
    { title: '2. Component con đọc props và children', code: `function DemoCard({ title, children }) {
  return (
    <article>
      <h3>{title}</h3>
      <div>{children}</div>
    </article>
  );
}`, explanation: 'Con không tự sửa title. Cùng một DemoCard có thể dùng nhiều lần với tiêu đề và nội dung khác nhau.' },
  ],
  state: [
    { title: '1. useState cho một giá trị đơn giản', code: `const [step, setStep] = useState(1);

<Input type="number" value={step}
  onChange={(event) => setStep(Number(event.target.value))} />

// Đọc step để hiển thị và làm bước tăng/giảm.
// Bản đầy đủ giới hạn step trong 1–100.`, explanation: 'useState trả về giá trị hiện tại và hàm cập nhật. Không gán step = 3 vì cách đó không yêu cầu React render lại.' },
    { title: '2. Reducer tập trung quy tắc thay đổi', code: `function reducer(count, action) {
  if (action.type === 'reset') return 0;
  if (action.type === 'increase') return count + action.step;
  if (action.type === 'decrease') return Math.max(0, count - action.step);
  return count;
}
const [count, dispatch] = useReducer(reducer, 0);

<button onClick={() => dispatch({ type: 'increase', step })}>
  Tăng {step}
</button>`, explanation: 'dispatch gửi ý định; reducer tính state kế tiếp. Quy tắc không âm ở một chỗ. Không gọi API hoặc sửa biến bên ngoài trong reducer.' },
  ],
  effects: [
    { title: '1. Effect bắt đầu và dọn timer', code: `useEffect(() => {
  if (!running) return; // Đã dừng thì không tạo interval.

  const timer = setInterval(() => {
    setTicks(previous => previous + 1);
  }, interval);

  return () => clearInterval(timer); // Cleanup.
}, [running, interval]);`, explanation: 'Đổi running/interval → dọn timer cũ rồi tạo timer mới. Unmount cũng dọn timer. Dùng updater previous để không phải đưa ticks vào dependency và tạo lại timer mỗi nhịp.' },
    { title: '2. Khi nào không cần useEffect?', code: `const [name, setName] = useState('Bạn');

// Giá trị suy ra: tính ngay trong render.
const greeting = 'Xin chào ' + name;

// Không cần state greeting rồi thêm effect setGreeting(...).
// Hành động người dùng: xử lý trực tiếp trong onClick.
<button onClick={() => setName('Bạn')}>Đổi tên</button>`, explanation: 'Effect dành cho đồng bộ với hệ thống ngoài React. Tính toán từ props/state và phản ứng nút bấm thường không cần effect.' },
  ],
  forms: [
    { title: '1. Zod định nghĩa dữ liệu hợp lệ', code: `const schema = z.object({
  name: z.string().trim().min(2, 'Nhập ít nhất 2 ký tự.'),
  email: z.email('Email chưa đúng định dạng.'),
  note: z.string().max(300),
});
type Values = z.infer<typeof schema>;

// .trim() làm "   " thành "" trước khi kiểm tra min.
// z.infer tạo kiểu TypeScript từ cùng schema runtime.`, explanation: 'Không viết một bộ điều kiện cho từng lần submit. Schema giữ quy tắc ở một nơi và có thông báo lỗi theo trường.' },
    { title: '2. RHF quản lý form, Input hiển thị ô nhập', code: `const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', note: '' },
  });

<form noValidate onSubmit={handleSubmit(onSubmit)}>
  <Field id="name" label="Tên" error={errors.name?.message}>
    <Input id="name" {...register('name')}
      aria-invalid={!!errors.name}
      aria-describedby={errors.name ? 'name-error' : undefined} />
  </Field>
  <Button type="submit" disabled={isSubmitting}>Gửi</Button>
</form>`, explanation: 'register nối ref/name/onChange/onBlur. handleSubmit chạy resolver trước khi gọi onSubmit. noValidate giúp hiển thị lỗi Zod nhất quán thay tooltip mặc định của browser; label và aria vẫn hỗ trợ accessibility.' },
    { title: '3. Khi nào cần Controller?', code: `// Ví dụ cho widget controlled (không phải Input native).
<Controller name="level" control={control}
  render={({ field }) => (
    <LevelPicker value={field.value} onValueChange={field.onChange} />
  )}
/>

// LevelPicker là component ví dụ, không có trong demo hiện tại.
// Input native đã dùng register: không bọc Controller cho có.`, explanation: 'Controller làm cầu nối khi widget dùng API value/onValueChange riêng. RHF không cung cấp Input UI; Input của repo là wrapper native có style.' },
  ],
  api: [
    { title: '1. useQuery đọc server state', code: `const notes = useQuery({
  queryKey: ['lab-notes', simulateError],
  queryFn: ({ signal }) => api<Note[]>(
    '/lab/notes' + (simulateError ? '?fail=true' : ''),
    { signal },
  ),
});

if (notes.isPending) return <p>Đang tải…</p>;
if (notes.error) return <p>{notes.error.message}</p>;`, explanation: 'Query key định danh cache và phải chứa tham số ảnh hưởng dữ liệu. Signal truyền tới fetch để hủy request không còn dùng. Không cần tự dựng loading/error bằng effect cho cùng request.' },
    { title: '2. useMutation ghi rồi làm mới cache', code: `const client = useQueryClient();
const create = useMutation({
  mutationFn: (values) => api('/lab/notes', {
    method: 'POST', body: JSON.stringify(values),
  }),
  onSuccess: () => client.invalidateQueries({ queryKey: ['lab-notes'] }),
});

// Gọi từ handler submit, không đặt trong useEffect.
await create.mutateAsync({ title: 'Bài mới', content: '' });`, explanation: 'Server xác nhận rồi query tải lại nguồn thật. Chưa dùng optimistic update nên không cần viết rollback. Không tự retry mutation tạo mới vì có thể ghi trùng.' },
    { title: '3. fetch phải kiểm tra HTTP status', code: `const response = await fetch('/api/books');
if (!response.ok) throw new Error('HTTP ' + response.status);
const data = await response.json();

// fetch chỉ reject với lỗi mạng/hủy request, không tự reject HTTP 400/503.
// api<T>() trong lib/api.ts gom xử lý này để không lặp lại.`, explanation: 'Thử nút HTTP 503 để thấy query đi vào nhánh error. Bấm tắt mô phỏng rồi tải lại để thấy nhánh success.' },
  ],
  nestjs: [
    { title: '1. Controller nhận request, service làm việc', code: `@Public()
@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Post('notes')
  create(@Body() input: CreateNoteDto) {
    return this.books.create(input);
  }
}`, explanation: 'POST /books đi vào create. Body đến service để kiểm tra; DTO type hoặc ApiProperty không tự validate dữ liệu runtime.' },
    { title: '2. Service gọi repository qua DI', code: `@Injectable()
export class BooksService {
  constructor(
    @Inject(NOTES_REPOSITORY) private readonly notes: NotesRepository,
  ) {}

  create(input: unknown) {
    const value = this.validate(input, true);
    return this.notes.create(value);
  }
}`, explanation: 'Service không new repository trực tiếp. Nest inject implementation do module đăng ký; test có thể truyền repository in-memory riêng cho từng case.' },
    { title: '3. Module nối token với implementation', code: `@Module({
  controllers: [BooksController],
  providers: [
    BooksService,
    { provide: NOTES_REPOSITORY, useClass: InMemoryNotesRepository },
  ],
})
export class BooksModule {}`, explanation: 'Interface TypeScript biến mất khi chạy; token Symbol vẫn tồn tại để Nest tìm provider. Đây là lý do phải dùng @Inject(token) cho interface.' },
  ],
  openapi: [
    { title: '1. Mô tả response thật bằng DTO', code: `export class BookDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() content!: string;
  @ApiProperty() completed!: boolean;
}

@Get('notes')
@ApiOkResponse({ type: NoteDto, isArray: true })
findAll() { return this.lab.findAll(); }`, explanation: 'Swagger cần response DTO rõ ràng. Chỉ viết return type interface không bảo đảm schema suy luận được tất cả trường.' },
    { title: '2. Generate một lần rồi dùng ở frontend', code: `# Chạy từ root, không cần API dev hoặc DB đang bật:
pnpm api:generate

// Trong NotesDemo:
import type { components } from '@/lib/generated/api';
type Note = components['schemas']['NoteDto'];
const notes = await api<Note[]>('/lab/notes');`, explanation: 'Script xuất schema từ Nest và sinh .d.ts. Không tự sửa generated file; sửa DTO và generate lại. Kiểu tĩnh không thay runtime validation và cũng không tự tạo fetch client.' },
  ],
  auth: [
    { title: '1. Server đặt cookie phiên', code: `const { token, user } = await auth.login(username, password, ip);
response.cookie('lab_session', token, {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
});
return user; // Không trả token/hash mật khẩu cho UI.`, explanation: 'Account và session tồn tại trong PostgreSQL; chỉ SHA-256 token hash được lưu server-side. Browser gửi raw token qua cookie HttpOnly cùng request; JavaScript không đọc được cookie.' },
    { title: '2. Guard kiểm tra quyền trước controller', code: `@Roles('owner')
@Get('staff')
listStaff() { return this.auth.list(); }

// Guard rút gọn:
const user = await auth.authenticate(sessionToken(request.headers.cookie));
if (roles && !roles.includes(user.role)) {
  throw new ForbiddenException(); // HTTP 403
}`, explanation: 'Thiếu/sai phiên là 401, đủ phiên nhưng sai role là 403. Ẩn nút ở UI chỉ giúp trải nghiệm, không bảo vệ endpoint.' },
    { title: '3. Context chia sẻ người dùng, không chia sẻ token', code: `const { user, logout } = useAuth();

<p>{user.name} · {user.role}</p>
<button onClick={logout}>Đăng xuất</button>

// logout gọi POST /auth/logout; server đánh dấu session revoked và xóa cookie.
// Không cần lưu token vào localStorage.`, explanation: 'AuthBoundary cung cấp context cho cây con. Rời bài auth không khóa các bài public. Sample dùng cùng khả năng auth nhưng nằm trong folder riêng.' },
  ],
};
