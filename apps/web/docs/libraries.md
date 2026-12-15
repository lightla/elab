# Thư viện frontend: học gì và dùng khi nào?

Audit FINAL ngày 2026-12-15 từ `package.json`, config và source hiện tại. Trọng tâm là mục đích, cách dùng và khi nào chưa cần từng thư viện. Demo học nằm trong `src/components/lab/`; cafe nằm trong `src/app/sample/` và `src/components/sample/`, API cafe trong `apps/api/src/sample/`.

Lab public; sample và bài auth có AuthBoundary riêng. Tài khoản seed là `owner` / `owner`. Mật khẩu ngắn chỉ được phép qua helper private khi tạo seed; API tạo tài khoản vẫn yêu cầu 8–128 ký tự. Không còn cấu hình mật khẩu seed bằng biến môi trường.

## 1. Nền tảng hiển thị và route

| Package | Vai trò và bằng chứng | Thực hành / khi chưa cần |
| --- | --- | --- |
| `react` | Component, state, context, effect; đang dùng trong auth và sample | State cục bộ cho mở panel, giá trị đơn giản; không dùng effect để tính giá trị có thể tính ngay khi render. |
| `react-dom` | Đưa React lên DOM; Next tích hợp renderer | Không tự gọi `createRoot` trong App Router. |
| `next` | App Router, server/client boundary, build, rewrite | `src/app/**/page.tsx` tạo URL, `layout.tsx` bao children; dùng Link cho chuyển trang nội bộ. |

Component mặc định là Server Component. Thêm `"use client"` tại ranh giới cần hook, event hoặc browser API; các module được import vào ranh giới đó phải phù hợp với client. Không đưa secret hoặc truy cập DB vào client. Client Component vẫn có thể được render HTML ban đầu trên server, không có nghĩa toàn bộ nó chỉ chạy ở browser. Nguồn: [React](https://react.dev/learn), [React DOM](https://react.dev/reference/react-dom), [Next server/client](https://nextjs.org/docs/app/getting-started/server-and-client-components), [routing](https://nextjs.org/docs/app/getting-started/layouts-and-pages).

`next.config.ts` bật `cacheComponents: true`, `partialPrefetching: true` và rewrite `/api/:path*` sang Nest qua `API_URL`. Đây không phải bằng chứng mọi response được cache. Client hiện gọi fetch từ hook/component, không tự tham gia cache dữ liệu trên server của Next. Khi học cache, xác định rõ cache browser/HTTP, React Query hay cache Next; session, quyền và dữ liệu thanh toán không dùng chung cache giữa người dùng. Chọn cache/revalidation theo dữ liệu; không học quy tắc “fetch luôn được cache”. Nguồn: [Next caching](https://nextjs.org/docs/app/getting-started/caching), [Cache Components](https://nextjs.org/docs/app/getting-started/cache-components), [rewrites](https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites).

## 2. UI có nhiều lớp, mỗi lớp giải quyết một việc

| Package | Hiện trạng | Quyết định thực hành |
| --- | --- | --- |
| `@base-ui/react` | Button dùng primitive từ `@base-ui/react/button` | Cung cấp hành vi và khả năng truy cập; vẫn cần style, label và kiểm tra keyboard. Dùng native HTML nếu đã đủ đơn giản. |
| `shadcn` | `components.json` chọn `base-nova`; Button nằm trong source; CSS import `shadcn/tailwind.css` | CLI thêm source để mình đọc/sửa. Chỉ add component cần dùng, review diff và dependencies. Không coi là bộ UI đóng hộp chỉ cần nâng package là source tự đổi. |
| `tailwindcss` | CSS import `tailwindcss`, token ở `globals.css` | Utility class cho bố cục/màu/responsive; dùng `bg-card`, `text-foreground`, không dùng màu trắng tinh theo quy tắc repo. Không cần thư viện CSS thứ hai cho vài style. |
| `@tailwindcss/postcss` | Plugin trong `postcss.config.mjs` | Biến CSS Tailwind khi dev/build; là build tool, không gọi trong React. PostCSS không là dependency trực tiếp riêng trong manifest. |
| `class-variance-authority` | `cva` và `VariantProps` trong Button | Định nghĩa `variant`/`size`, tránh nhiều nhánh nối class; class tĩnh đơn giản chưa cần cva. |
| `cn` | `utils.ts` re-export; Button import qua `@/lib/utils` | Ghép class có điều kiện và xử lý nhóm Tailwind xung đột; dùng chung helper qua utils. |
| `lucide-react` | `LearningInfo` import `Info` | Icon SVG React; import icon cần dùng. Nút chỉ có icon cần tên truy cập; icon trang trí nên ẩn khỏi screen reader. |
| `tw-animate-css` | Import toàn cục; chưa thấy class `animate-*` được dùng lúc audit | Các utility animation CSS; chỉ dùng khi giúp hiểu chuyển trạng thái, tôn trọng reduced motion. Không tự tạo hiệu ứng khi chỉ cài package. |

Nguồn: [Base UI Button](https://base-ui.com/react/components/button), [shadcn](https://ui.shadcn.com/docs), [CLI](https://ui.shadcn.com/docs/cli), [Tailwind/PostCSS](https://tailwindcss.com/docs/installation/using-postcss), [cva](https://cva.style/docs), [cn repository](https://github.com/shadcn-ui/cn), [Lucide React](https://lucide.dev/guide/packages/lucide-react), [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css).

Lưu ý khác biệt với ví dụ mạng: nhiều bản shadcn dùng helper tên `cn()` cài bằng `clsx` + `tailwind-merge`. Repo này dùng **package `cn`**, không khai báo trực tiếp hai package kia. `clsx` chủ yếu nối class có điều kiện; giải quyết utility xung đột là việc khác. Button dùng `@/lib/utils`, nơi re-export `cn` từ package; không có hai thuật toán ghép class riêng.

`shadcn` hiện ở dependencies. CLI về vai trò là công cụ phát triển, có thể chuyển sang devDependencies khi chuẩn hóa manifest. Tuy nhiên `globals.css` đang import CSS từ package nên môi trường build vẫn phải cài nó.

## 3. Form: UI, state và kiểm tra dữ liệu

| Package | Vai trò | Hiện trạng lúc quét source |
| --- | --- | --- |
| `react-hook-form` | Quản lý giá trị, dirty/touched, errors, submit qua `useForm` | FormsDemo và NoteEditor trong NotesDemo dùng register, handleSubmit, reset và formState. |
| `@hookform/resolvers` | Adapter `zodResolver` đưa lỗi schema vào RHF | Được dùng trong FormsDemo và NotesDemo; không phải schema hay UI. |
| `zod` | Schema kiểm tra dữ liệu lúc chạy; suy ra type bằng `z.infer` | FormsDemo kiểm tra tên/email/ghi chú; NotesDemo kiểm tra title/content trước khi gửi API. |

React Hook Form không cung cấp Input UI. Bắt đầu với `<input {...register('title')}>`; custom component phải chuyển đúng ref, name, onChange, onBlur. Chỉ dùng `Controller` khi component có giao diện controlled cần ánh xạ value/event; không register hai lần. Dùng label, `aria-invalid`, liên kết thông báo lỗi; đặt defaultValues và `reset` khi chuyển bản ghi. Khóa submit khi đang gửi và hiển thị lỗi server, không chỉ toast thành công.

FormsDemo (`src/components/lab/forms-demo.tsx`) gửi bản xem trước có delay giả lập, không gọi API. NotesDemo (`src/components/lab/notes-demo.tsx`) dùng cùng cách nối RHF/Zod cho CRUD thật; NoteEditor có key theo bản ghi để khởi tạo đúng form khi đổi mục sửa. Ví dụ rút gọn cách nối schema:

```tsx
const schema = z.object({ title: z.string().trim().min(1, 'Nhập tiêu đề') });
type Values = z.infer<typeof schema>;
const form = useForm<Values>({
  resolver: zodResolver(schema),
  defaultValues: { title: '' },
});
// <form onSubmit={form.handleSubmit(save)}>... input + lỗi ...</form>
```

Import tương ứng từ `zod`, `react-hook-form`, `@hookform/resolvers/zod`, trong Client Component. Với số, nhớ input thường trả chuỗi; quyết định chuyển đổi rõ ràng và kiểm tra rỗng/NaN. Khi schema có transform, phân biệt `z.input` và `z.output` thay vì ép type cho hết lỗi.

TypeScript bị xóa khi chạy: `as Values` không kiểm tra JSON. Zod `safeParse` trả kết quả thành công/lỗi lúc chạy; frontend validation giúp trải nghiệm, backend vẫn chịu trách nhiệm dữ liệu, quyền và quy tắc nghiệp vụ. Form một ô đơn giản có thể dùng HTML validation và state; RHF đáng dùng khi nhiều trường, lỗi và vòng đời chỉnh sửa phức tạp. Nguồn: [useForm](https://react-hook-form.com/docs/useform), [Controller](https://react-hook-form.com/docs/usecontroller/controller), [resolvers](https://github.com/react-hook-form/resolvers), [Zod basics](https://zod.dev/basics), [TypeScript basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html).

## 4. CRUD với TanStack Query

`@tanstack/react-query` được dùng trong NotesDemo cho CRUD `/lab/notes`. QueryClient được tạo ổn định bằng lazy useState, có `staleTime: 15000`; query key thực tế là `['lab-notes', simulateError]`. Query chuyển signal qua `api` tới fetch; mutation thành công await invalidation theo prefix `['lab-notes']`. Retry mặc định của demo tối đa một lần cho lỗi mạng/5xx, bỏ retry cho ApiError có status dưới 500; chế độ mô phỏng HTTP 503 đặt retry false. Mutation không cấu hình retry hoặc optimistic update.

React Query quản lý dữ liệu server: tải, cache, đồng bộ, trạng thái pending/error và mutation. RHF quản lý bản nháp form; `useState` quản lý UI. Đặt QueryClient ổn định trong client provider; không tạo mới mỗi render, không dùng singleton server chia cache người dùng. Xem [Quick Start](https://tanstack.com/query/latest/docs/framework/react/quick-start).

- **Query key:** dùng mảng tuần tự hóa được, ví dụ `['lab', 'notes', { search, page }]`, detail `['lab', 'note', id]`. Mọi biến ảnh hưởng kết quả phải có trong key. Phân biệt dữ liệu theo tài khoản hoặc xóa cache khi đổi phiên. Không đặt mật khẩu/token vào key. [Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys).
- **Cancellation:** queryFn nhận `{ signal }`; truyền xuống `fetch(url, { signal })` qua mọi helper. Nếu bỏ signal, request chưa chắc dừng khi observer không còn dùng. `cancelQueries` không hoàn tác mutation đã đến server; hủy browser request không đồng nghĩa server rollback. Không biến AbortError thành kết quả thành công. [Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation).
- **Invalidation:** sau create/update/delete thành công, `await queryClient.invalidateQueries({ queryKey: ['lab', 'notes'] })`; update cũng xử lý detail liên quan. Invalidation đánh dấu stale và thường refetch query đang active, không tự xóa toàn bộ cache hay luôn gọi lại mọi query inactive. Bắt đầu với invalidation; optimistic update cần cancel/snapshot/rollback khi lỗi. [Invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation).
- **Retry:** mặc định query phía client retry 3 lần, mutation không tự retry. Không retry mù lỗi 400/401/403 hoặc thao tác thu tiền/tạo mới có thể ghi trùng. Có thể đặt `retry: false` trong bài đầu cho lỗi dễ quan sát; bài sau dùng điều kiện theo status và tính idempotent. [Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults), [mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations).
- **Độ mới:** mặc định dữ liệu stale ngay; có thể refetch khi mount/focus/reconnect. `staleTime` quyết định thời gian coi dữ liệu còn mới, `gcTime` quyết định giữ cache không còn observer bao lâu (mặc định client 5 phút). Đừng nhầm background fetching với lần tải đầu; giữ dữ liệu hiện có và báo lỗi phù hợp. [Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults).

Ví dụ rút gọn query đang dùng trong NotesDemo (Note lấy từ generated schema):

```tsx
useQuery({
  queryKey: ['lab-notes', simulateError],
  queryFn: ({ signal }) => api<Note[]>(
    `/lab/notes?delayMs=500${simulateError ? '&fail=true' : ''}`,
    { signal },
  ),
  retry: simulateError ? false : undefined,
});
```

`fetch` không throw chỉ vì HTTP 400/500. `src/lib/api.ts` đã kiểm tra `response.ok` và forward `RequestInit`, nên có thể nhận signal khi caller truyền vào; generic `api<T>` chỉ ép kiểu, chưa runtime parse.

So với `useEffect`: tự fetch phải tự xây pending/error, AbortController, tránh response cũ ghi đè mới, cache và reload sau mutation. Dùng effect khi học các cơ chế này hoặc đồng bộ browser API; CRUD dùng nhiều màn hình phù hợp React Query. Không chạy song song effect fetch và useQuery cho cùng một dữ liệu. Nguồn: [React fetching in effects](https://react.dev/reference/react/useEffect#fetching-data-with-effects).

## 5. Hợp đồng API và công cụ phát triển

### URL state và thông báo thao tác

| Package | Mục đích | Thực hành / khi chưa cần |
| --- | --- | --- |
| `nuqs` | Đồng bộ state với query string để bộ lọc, tab hoặc phân trang có thể chia sẻ và khôi phục từ URL | Đã có trong dependencies. Dùng `useQueryState`/`useQueryStates`, parser và default rõ ràng, adapter cho Next App Router. State mở hộp thoại tạm thời thường chỉ cần useState. |
| `sonner` | Hiển thị toast báo kết quả thao tác như lưu thành công hoặc request thất bại | Đã có trong dependencies. Render Toaster ở ranh giới phù hợp, gọi toast từ kết quả thao tác; lỗi field vẫn hiện cạnh input. Không dùng toast thay nội dung lỗi cần đọc lâu. |

Demo URL-state và toast áp dụng khái niệm chung cho Lab. Ví dụ nuqs: `useQueryState('q', parseAsString.withDefault(''))`; xóa bằng null, chọn replace khi gõ liên tục và push khi cần Back quay về trạng thái trước. URL là dữ liệu không tin cậy: parser giúp chuyển kiểu nhưng server vẫn phải validate tham số; không đưa secret hoặc dữ liệu form riêng tư lên URL. URL state không phải cache API: nếu bộ lọc thay đổi kết quả query, đưa nó vào query key của React Query.

Với Sonner, chỉ báo thành công sau khi thao tác thành công, xử lý lỗi có thông điệp hữu ích và tránh toast lặp mỗi lần render/refetch. `toast.promise` có thể phản ánh pending/success/error nhưng không thay việc await, xử lý HTTP và invalidation. Dùng token theme của repo, kiểm tra bàn phím và thông báo truy cập. Việc có dependency không tự xác nhận demo đã được nối vào route.

Nguồn: [nuqs basic usage](https://nuqs.dev/docs/basic-usage), [adapters](https://nuqs.dev/docs/adapters), [URL/history options](https://nuqs.dev/docs/options), [Sonner](https://sonner.emilkowal.ski/).

| Package | Vai trò / tình trạng | Cách dùng có ích |
| --- | --- | --- |
| `openapi-typescript` | `pnpm api:generate` tạo `src/lib/generated/api.d.ts`; NotesDemo dùng `components['schemas']['NoteDto']` | Sinh types từ OpenAPI, không tự sinh fetch client hoặc validator. Sửa DTO/schema rồi generate lại. |
| `typescript` | Kiểm tra kiểu; web bật strict/noEmit, alias `@/*` | Typecheck không thay runtime validation; alias không phải package npm. |
| `@types/react`, `@types/react-dom` | Kiểu cho React/DOM renderer | Giúp compiler/editor hiểu props và API; không thêm hành vi lúc chạy. |
| `@types/node` | Kiểu Node cho code/config | Giúp compiler hiểu API Node; không cung cấp runtime. |
| `eslint` | Script `lint: eslint`, flat config | Bắt vấn đề code; không coi lint là test nghiệp vụ. |
| `eslint-config-next` | Config core-web-vitals và TypeScript | Quy tắc Next/React, bỏ qua `.next`, out/build, next-env.d.ts. Giữ tương thích Next. |

Nguồn: [openapi-typescript](https://openapi-ts.dev/introduction), [CLI](https://openapi-ts.dev/cli), [TypeScript](https://www.typescriptlang.org/docs/), [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped), [ESLint](https://eslint.org/docs/latest/use/configure/), [Next ESLint](https://nextjs.org/docs/app/api-reference/config/eslint).

Từ root, `pnpm api:generate` build API, chạy `apps/api/src/export-openapi.ts` đã biên dịch để xuất `docs/openapi.json`, rồi sinh type frontend. Script tạo Nest app để đọc metadata và đóng app, không mở cổng HTTP; không cần server dev hoặc PostgreSQL đang chạy. Các dependency phải được cài trước. Swagger UI `/docs` và endpoint `/docs-json` vẫn cần API đang chạy để truy cập bằng browser.

```bash
pnpm api:generate
pnpm --filter web lint
pnpm --filter web exec tsc --noEmit
pnpm --filter web build
```

Kiểm tra schema response có mô tả DTO đầy đủ trước khi tin type generated; TS return type không bảo đảm Swagger suy luận được mọi interface/generic. Lệnh trên là hướng dẫn, audit tài liệu chưa chạy chúng. Web chưa có script test/runner riêng; không nói đã có Vitest hay Playwright ở frontend. `next build` không thay lint, test HTTP hoặc kiểm tra keyboard/browser.

## 6. Liên hệ nhóm thư viện trong manifest công ty

Theo thông tin khảo sát hai manifest công ty do người dùng cung cấp, có các nhóm Amplify/Apollo/AppSync/Stripe/Hey API/Axios và package survey private. Bảng này giải thích mục đích để đọc manifest; không xác nhận từng package thuộc repo nào hoặc đã được source sử dụng. Không đọc credentials, cấu hình tài khoản hay sao chép code công ty. Các nhóm dưới đây không phải dependency trực tiếp của Lab.

| Nhóm | Dùng để làm gì? | Liên hệ với Lab / khi chưa cần |
| --- | --- | --- |
| AWS Amplify | Bộ công cụ/thư viện tích hợp frontend với khả năng backend AWS như auth, data và storage | Học ranh giới frontend/backend và phiên đăng nhập trước; Lab local chưa cần tài khoản cloud. [Amplify docs](https://docs.amplify.aws/react/). |
| Apollo Client | Gọi GraphQL, quản lý query/mutation và cache phía client | Cùng giải quyết server state như React Query nhưng có mô hình GraphQL/cache riêng; không thêm hai cache cho cùng dữ liệu khi chưa có lý do. [Apollo docs](https://www.apollographql.com/docs/react). |
| AWS AppSync | Dịch vụ backend quản lý GraphQL và dữ liệu/thông điệp realtime | Là dịch vụ, không đồng nghĩa một package React hoặc HTTP client. Lab dùng Nest REST để học request/service trước. [AppSync docs](https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html). |
| Stripe SDK | Tích hợp API thanh toán hoặc UI thu thập thông tin thanh toán tùy SDK frontend/backend | Không suy ra đã thanh toán thật chỉ vì có package. Lab CRUD không cần cài Stripe hay dùng tài khoản công ty. [Stripe SDKs](https://docs.stripe.com/sdks). |
| Hey API | Generate type, SDK/client và đầu ra khác từ OpenAPI tùy plugin | Phân biệt với openapi-typescript trong Lab hiện chỉ generate type. Chỉ chọn generator phức tạp hơn khi cần đầu ra đó. [Hey API docs](https://heyapi.dev/docs/openapi/typescript/get-started). |
| Axios | HTTP client dựa trên Promise, hỗ trợ cấu hình request/response và interceptor | Là transport, không thay cache/invalidation của React Query; Lab dùng fetch qua helper api nên chưa cần thêm. [Axios docs](https://axios-http.com/docs/intro). |
| Package survey private | Package nội bộ; tên gọi không đủ để biết nó là UI khảo sát, domain logic hay API client | Chỉ kết luận sau khi đọc tài liệu công khai/được phép hoặc exports được cung cấp. Không đoán API, tìm token registry hoặc sao chép implementation; demo Lab dùng ví dụ độc lập. |

Thứ tự bài tập: đọc route → chỉnh Button variant → thêm form RHF/Zod → đọc OpenAPI và generate type → query GET có signal → mutation và invalidation → URL filter với nuqs → phản hồi thao tác với Sonner → thử HTTP lỗi, đổi filter nhanh và đổi phiên. Mỗi bước giải thích thư viện giúp giảm phần code tự viết nào.
