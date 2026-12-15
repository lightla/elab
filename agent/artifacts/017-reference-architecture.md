# 017 — Kiến trúc tham khảo cho Learning Lab

Ngày kiểm tra: 2026-12-15. Đây là báo cáo đọc source cục bộ, không phải đề xuất sao chép sản phẩm. Repo chính là `/home/sangvu/workspace/msv/jcci_lobo_v2_survey_web` (ký hiệu **S**); repo đối chiếu là `/home/sangvu/workspace/msv/jcci_lobo_v2_web` (**W**). Mọi đường dẫn S/W bên dưới được tính từ hai thư mục tuyệt đối này.

Đã đọc `AGENTS.md` của cả hai repo và hướng dẫn/task/plan hiện tại của Lab. Hai AGENTS chỉ dẫn đọc tài liệu Next tương ứng trước khi viết code; lần này không viết code vào repo tham khảo. Không đọc `.env`, `amplifyconfiguration`, `aws-exports`, không chạy ứng dụng, test, SDK generation hoặc script có thể kết nối dịch vụ. Không dùng web hay truyền dữ liệu công ty ra ngoài. ICM cục bộ không khả dụng; bằng chứng lấy trực tiếp từ file và import. Chỉ tạo tài liệu này trong Lab; không triển khai module, không thay dependency.

## 1. Phân loại kiến trúc có giới hạn

S là Next App Router, tổ chức chủ yếu theo tính năng, kết hợp các lớp dùng chung (`providers`, `configs`, `client`, `lib`, `components`). Ví dụ route → workspace → query/API → transport thể hiện phân chia trách nhiệm thực tế. Chưa đủ căn cứ gọi toàn bộ là Feature-Sliced Design: không thấy bằng chứng kiểm tra quy tắc layer/slice/public API qua những file đã đọc. Cũng không nên gọi là Clean Architecture: shared config còn phụ thuộc vào một feature cụ thể, các feature import lẫn nhau, API helper chứa cả auth và mapping.

W có cả `src/features` và `src/modules`; ví dụ feature thanh toán và module login cùng tồn tại. Đây là cấu trúc hỗn hợp theo tính năng và lớp kỹ thuật, không nên ép vào một nhãn kiến trúc thuần nhất. Tên `controllers` trong hook frontend không chứng minh có controller HTTP như Nest.

Bằng chứng về ranh giới chưa tuyệt đối:

- S `src/configs/query-client.ts` import `ApiError` từ `features/surveys/survey-api.ts`.
- S `src/configs/axios/client.ts` import `ApiError`, `getAuthToken` từ feature surveys; `src/lib/auth/session-queries.ts` cũng import API của surveys và tenants.
- S `src/features/surveys/survey-workspace.tsx` import quyền tenant, auth contexts, subscription hook và nhiều component cùng feature. Có điều phối bằng effect/state và `queryClient.fetchQuery`, không phải mọi request đều qua `useQuery` khai báo.
- W `src/modules/login/controllers/login.controller.ts` import access controller từ `features/auth`, SDK user, scope helpers và query client.

## 2. Route mỏng và feature folder

| Bằng chứng | Trách nhiệm quan sát được | Bài học cho Lab |
| --- | --- | --- |
| S `src/app/(dashboard)/surveys/page.tsx`, `surveys/[id]/page.tsx` | Khai báo metadata và render `SurveyWorkspace` | Route kết nối framework; hành vi màn hình nằm ở feature |
| S `src/app/(dashboard)/layout.tsx` | Bọc `AuthGuard` và shell | Layout chia sẻ shell/điều kiện truy cập cho nhóm route |
| S `src/features/surveys/` | Workspace, list/form/detail, model, API, query options | Gom file theo mục đích, chỉ tách thêm khi có trách nhiệm rõ |
| W `src/app/admin/payment-deves/page.tsx` | Bọc feature list trong `Suspense` | Có thể giữ route ngắn mà feature vẫn tự quản loading/error |
| W `src/features/admin-payment-deves/` | API, list hook, UI, workbook helpers, tests | Đặt test và helper gần nơi dùng khi phù hợp |

Hai route surveys dùng cùng workspace: không suy ra mỗi route có module độc lập hoặc mọi page đều mỏng. Đây là các ví dụ đã đọc, không phải kiểm kê toàn bộ route.

## 3. Adapter, mapper và hợp đồng API

S `openapi-ts.config.ts` cấu hình `@hey-api/openapi-ts`, client Axios, SDK dạng class, `throwOnError`, và plugin tạo TanStack query options. Đầu ra ở `src/client/http/{sdk.gen.ts,types.gen.ts,@tanstack/react-query.gen.ts}`. Việc có generated query options không có nghĩa mọi feature đang dùng chúng.

Luồng có import/call thực:

- S `features/plans/plan-api.ts` import `PlanService` từ SDK generated, import DTO types và side-effect import cấu hình Axios; gọi SDK và lấy `.data`. Đây là adapter mỏng cho feature.
- S `features/tenants/tenant-api.ts` dùng SDK, gọi `mapTenant` từ model để chuyển response thành dữ liệu UI. `getTenants` trả `{ total, items: data.items.map(mapTenant) }`.
- S `features/surveys/survey-api.ts` vẫn có `apiFetch`, `apiFetchBlob` dùng native fetch, xử lý token/tenant/header và `ApiError`. Cùng file có `mapApiSurveyToSeed`; workspace thực sự gọi mapper khi tải/cập nhật dữ liệu. Đây là hai đường transport đồng tồn tại, không phải toàn bộ API đã được generated.
- W `features/admin-payment-deves/api.ts` dùng Axios instance trực tiếp, gắn tenant header, nhận `AbortSignal`, trả `.data`; không phải ví dụ nào cũng gọi generated SDK.
- W có hai client generated `src/client/http` và `src/client/http-user`. `providers/user-api-client.provider.tsx` nối cấu hình user client bằng side-effect import `configs/axios/user-client.ts`.

Mapper giúp UI không phụ thuộc toàn bộ shape API, nhưng mapper không thay runtime schema validation. `mapApiSurveyToSeed` có fallback thời gian hiện tại và ép kiểu `any`; nên dạy cách xác định default và test đầu vào thiếu trường, không mang nguyên quyết định domain này sang Lab.

## 4. Query keys, cancellation và vòng đời cache

S `providers/query-provider.tsx` tạo QueryClient ổn định bằng lazy `useState(createQueryClient)`. Provider nghe Amplify Hub auth và clear cache khi signed-in/signed-out. `configs/query-client.ts`: staleTime 30 giây, không refetch khi focus, không retry lỗi `ApiError` 4xx; lỗi khác tối đa một lần retry; mutation không retry. Options từng query có thể ghi đè mặc định.

Các ví dụ cụ thể:

- S `features/surveys/survey-queries.ts`: key gồm resource, userId, tenantCode, list; staleTime 0 và retry false. Query function gọi `getSurveys()` theo context hiện hành, không nhận signal trong options này. Không khẳng định tất cả query đều hỗ trợ hủy.
- S `features/tenants/tenant-queries.ts`: list key gồm userId, filters đã trim keyword, limit và offset; detail key có username. Query function truyền signal; enabled phụ thuộc user/identifier. Đây là ví dụ rõ về cache phân biệt filter, trang và người dùng.
- S `lib/auth/session-queries.ts`: profile/session key chứa userId. `providers/tenant-session-provider.tsx` fetch session qua QueryClient và điều phối chuyển tenant; cần đọc cả vòng đời thay scope, không chỉ nhìn một mảng key.
- W `features/admin-payment-deves/list/useAdminPaymentDevesList.tsx`: key `payments/tenant/rules`, enabled khi có tenant, signal tới adapter, retry false.
- W `features/admin-payment-deves/list/index.tsx`: list key có tenant, năm, ngày, filter lỗi, page và pageSize; có invalidate prefix `payments/tenant` sau thao tác. Tuy nhiên query `ccisSummary` dùng key `admin-payment-deves/ccis-summary/year/date` trong khi queryFn nhận tenant. Đây là điểm thiếu tenant trong key cần lưu ý; chưa kiểm toán mọi cơ chế clear cache khi đổi scope nên không kết luận đã xảy ra rò dữ liệu.

Ứng dụng vào bài học: key phải phản ánh tham số làm thay đổi kết quả; truyền signal xuyên queryFn → adapter → HTTP; giải thích invalidate sau mutation; kiểm tra context đổi trong lúc request còn chạy. Key/client cache không phải cơ chế phân quyền backend.

## 5. Auth và provider composition

S `app/layout.tsx` bọc `AmplifyProvider` → `QueryProvider`; dashboard layout mới bọc auth guard và shell. `providers/amplify-provider.tsx` gọi cấu hình Amplify và tạo AppSync client; không cần mở file chứa cấu hình triển khai để hiểu quan hệ này.

S `components/auth/auth-guard.tsx` gọi `getCurrentUser`, fetch profile qua `accountProfileOptions`, phân biệt lỗi chưa đăng nhập với lỗi cần thử lại, rồi render `AccountProfileProvider` và `TenantSessionProvider`. Account provider chuyển profile thành view model, cache theo user và cleanup storage listener. Tenant provider có loading/error, bootstrap, active tenant context và cleanup. Đây là phối hợp identity, profile và scope; không nên gộp tất cả thành một boolean `isLoggedIn`.

W `providers/app-providers.tsx` chọn trả children trực tiếp cho `/company-survey`, còn nhánh khác dynamic import `admin-providers.tsx`. Admin composition gồm cấu hình Amplify/user SDK → QueryProvider → AuthenticatedAccessGate → ScopeProvider → RouteAccessGuard, thêm Toaster. Không suy ra nhánh company-survey không có kiểm soát nào khác chỉ vì bỏ wrapper này.

Auth guard frontend phục vụ điều hướng/UX. Báo cáo frontend này không chứng minh API server xác thực và phân quyền đầy đủ; Lab vẫn phải kiểm tra quyền ở backend khi bài học cần auth.

## 6. Thư viện: khai báo so với dùng thật

| Thư viện/nhóm | Bằng chứng dùng thực tế | Giới hạn kết luận |
| --- | --- | --- |
| Next/React | Route/layout, client workspace và providers ở cả S/W | Chỉ đọc snapshot local; không xác minh phiên bản mới nhất trên web |
| TanStack Query | S query options, providers và `fetchQuery`; W payment `useQuery` | Không phải mọi fetch đều đi qua Query |
| Hey API + Axios | S generator config → PlanService adapter → configured client; W hai SDK và Axios adapters | Generated type không tự xác thực JSON; generated helper tồn tại chưa đủ chứng minh dùng |
| Amplify | S guard `getCurrentUser`, API `fetchAuthSession`, QueryProvider Hub; W login `signIn` | Hạ tầng identity của hệ thống tham khảo, không phải prerequisite cho Notes |
| Apollo/AppSync | S `hooks/useSubscribeMessage.ts` import Apollo client và Amplify AppSync client; config dựng auth/subscription links | Đây là transport realtime ngoài luồng REST; chưa chạy để xác minh deployment |
| Stripe | S `features/tenants/tenant-checkout.ts` import `loadStripe` từ `/pure`; card-entry hook dùng Stripe Elements types và helper này | Phục vụ payment, không cài cho bài CRUD phổ thông |
| RHF + resolver + Zod | W `modules/login/controllers/login.controller.ts` dùng `useForm`/`zodResolver`; `modules/login/utils/schema.ts` import Zod | S manifest không khai báo trực tiếp bộ này; `features/company-survey/index.tsx` có import `useFormContext`/`useWatch` từ RHF, cần kiểm tra dependency ownership riêng nếu build/chuẩn hóa |
| nuqs | W manifest khai báo; `features/admin-survey/shared/survey-web-providers/index.tsx` render `NuqsAdapter`; các component survey import wrapper | Chỉ xác nhận adapter integration tại app source. Không thấy direct `useQueryState`/`useQueryStates` trong lần tìm src W; chưa đọc internals vendor. S manifest không có nuqs |
| clsx + tailwind-merge | W `src/lib/cn.ts` ghép class qua hai thư viện | Không áp nguyên implementation lên Lab khi Lab đã có helper tương đương |
| Vendor survey/master widgets | S root import survey styles; W survey wrapper nối tenant resolver, scoped CSS, adapter và cleanup body class | Package riêng phục vụ hệ thống; không sao chép hoặc cài để học form/CRUD cơ bản |

Ví dụ URL ở W payment list dùng `useSearchParams`/`useRouter`, kiểm tra page/pageSize rồi điều hướng; không gọi đó là ví dụ hook nuqs. Main agent có thể xây bài URL state bằng thư viện phù hợp sau khi kiểm tra API chính thức riêng, không suy từ sự có mặt của adapter.

## 7. Chiến lược test đã quan sát

S `package.json` chạy `node --import tsx --test tests/*.test.ts`: Node test runner + TypeScript loader, không phải Jest. Ví dụ:

- `tests/query-management.test.ts`: QueryClient thật, phân biệt key theo filter/page/user, cache/in-flight deduplication, retry/cancellation. Đây là test hành vi cache đáng dạy.
- `tests/session-queries.test.ts`: thay fetch để kiểm tra session/profile/query và khôi phục fetch; kiểm tra scope khác nhau.
- `tests/dashboard-routing.test.ts`: test helper route/menu/quyền bằng input/output, không render Next page.
- `tests/auth-and-api-error.test.ts`: kiểm tra error type, fail-closed tenant context và request normalization với fetch giả. Có test chỉ kiểm tra export function; độ sâu không đồng đều.
- Có script `test:smoke` riêng; chưa đọc/chạy script nên không gọi là browser E2E hay khẳng định coverage.

W `jest.config.js` dùng `next/jest`, jsdom, alias/mock SVG, setup và reporters/coverage; generated `.gen.ts` nằm trong coverage ignore. `jest.setup.ts` cung cấp jest-dom, mock navigation, browser observers và config. Có cấu hình ts-jest nhưng không suy mọi transform thực chạy theo một cơ chế nếu chưa chạy runner.

- `features/admin-payment-deves/__tests__/payment.test.ts`: mock Axios, kiểm tra method/header/payload/version, test workbook helper.
- `features/admin-payment-deves/__tests__/screens.test.tsx`: Testing Library render dưới QueryClient mới, mock API/router, tương tác và quan sát UI/đường dẫn. Đây là component test trong jsdom, không phải browser E2E thật.
- Không chạy test/build ở repo tham khảo; không sử dụng các report test có sẵn để tuyên bố hiện tại pass. Không suy tỷ lệ coverage từ số file test.

## 8. Chọn bài học chung cho Lab

Nên dạy bằng ví dụ Notes tự viết: route mỏng; feature gồm UI/model/API/query options khi đủ nhu cầu; adapter trả dữ liệu ổn định; mapper nhỏ có test khi shape UI khác API; key chứa filter/phân trang/scope cần thiết; signal và retry có chủ ý; provider có vòng đời rõ; form draft tách khỏi server cache; tests kiểm tra hành vi quan sát được. Helper phải có mục đích cụ thể (parse URL, normalize input, map DTO, ghép class), tránh gom tất cả vào file utils lớn.

Nên giữ ví dụ nhỏ trước khi trừu tượng hóa. Không cần thêm nhiều lớp chỉ để giống sơ đồ enterprise. Nếu config chung cần `ApiError`, nên cân nhắc đặt hợp đồng error ở module HTTP chung thay vì phụ thuộc feature Notes; đây là khuyến nghị cho thiết kế mới, chưa sửa repo nào.

Chỉ giới thiệu AWS/Cognito/AppSync, Stripe, nhiều SDK/backend, tenant switching và vendor widgets như nhu cầu hệ thống lớn. Không cài theo danh sách dependency của repo tham khảo; quyết định theo mục tiêu bài học, dependency hiện có và chi phí vận hành. Không đưa endpoint, cấu hình cloud, dữ liệu nghiệp vụ, nội dung UI hay source độc quyền sang Lab. Báo cáo chỉ ghi quan hệ kiến trúc và đường dẫn bằng chứng.

Trạng thái: hoàn thành khảo sát có chọn mẫu và viết tài liệu; chưa triển khai đề xuất, chưa audit toàn bộ import graph hoặc xác minh runtime của hai repo tham khảo.
