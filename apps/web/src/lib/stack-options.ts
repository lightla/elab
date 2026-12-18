import { extendedStackOptions } from './extended-stack-options';
export type StackOption = { name: string; difference: string; href: string };
export type StackCategory = {
  id: string; title: string; purpose: string; lab: string;
  same: string; options: StackOption[]; decision: string; exercise: string;
};

// Các lựa chọn là nội dung học, không phải danh sách package cần cài.
export const stackOptions: StackCategory[] = [
  { id: 'ui', title: 'UI component', purpose: 'Button, dialog, form field và bảng có hành vi nhất quán.', lab: 'shadcn + Base UI + Tailwind.', same: 'Đều giúp xây giao diện React dùng lại được; không xử lý nghiệp vụ backend.', options: [
    { name: 'shadcn/ui', difference: 'Đưa source component vào repo: tự sở hữu và sửa style, nhưng cũng tự bảo trì source đó.', href: 'https://ui.shadcn.com/docs' },
    { name: 'Ant Design', difference: 'Bộ component có style sẵn, phù hợp màn hình quản trị nhiều form/table. Cần học API và hệ thống theme của antd.', href: 'https://ant.design/docs/react/introduce/' },
    { name: 'Material UI (MUI)', difference: 'Component React theo Material Design, có theme và bộ component sẵn. Material Design là hệ thiết kế, không phải tên package React.', href: 'https://mui.com/material-ui/getting-started/' },
  ], decision: 'Chọn một UI kit chính. Chọn shadcn nếu muốn đọc/sửa component sâu; cân nhắc Ant Design cho admin hoặc MUI khi muốn Material Design. Đây là gợi ý học, không phải đánh giá hiệu năng.', exercise: 'Thiết kế cùng form tạo ghi chú bằng một kit; ghi lại cách theme, hiển thị lỗi và điều hướng bàn phím.' },
  { id: 'css', title: 'Style, class và animation', purpose: 'Bố cục, spacing, màu và biến thể component.', lab: 'Tailwind, cva, cn, tw-animate-css.', same: 'CSS Modules, Tailwind và CSS-in-JS cùng tạo style; cva/clsx chỉ hỗ trợ tổ chức class, không thay CSS.', options: [
    { name: 'Tailwind CSS', difference: 'Utility class trong JSX, theme token dùng chung; cần hiểu CSS chứ không thay kiến thức CSS.', href: 'https://tailwindcss.com/docs' },
    { name: 'CSS Modules', difference: 'CSS scope theo file, viết CSS trực tiếp; cần tự quy ước token và variant.', href: 'https://nextjs.org/docs/app/getting-started/css' },
    { name: 'Emotion', difference: 'Viết style bằng JavaScript; cần xem tích hợp SSR/App Router của stack được chọn.', href: 'https://emotion.sh/docs/introduction' },
  ], decision: 'Giữ một cách styling chính; helper ghép class không phải một UI kit thứ hai.', exercise: 'Tạo card có 2 variant và theme dịu, không dùng màu trắng tinh.' },
  { id: 'form', title: 'Quản lý form', purpose: 'Giá trị, dirty/touched, validation và submit.', lab: 'React Hook Form + Zod.', same: 'Đều tổ chức dữ liệu nhập và lỗi; component Input chỉ là phần hiển thị.', options: [
    { name: 'React Hook Form', difference: 'register cho input native; Controller cho widget controlled. Có thể gắn schema qua resolver.', href: 'https://react-hook-form.com/get-started' },
    { name: 'Formik', difference: 'Mô hình form state và helper riêng; cần học lại API, không phải thay import là tương đương.', href: 'https://formik.org/docs/overview' },
    { name: 'Ant Design Form', difference: 'Tích hợp Form.Item, rules và UI của antd; thường không cần bọc thêm một form manager cho cùng form.', href: 'https://ant.design/components/form/' },
  ], decision: 'Moka giữ RHF. Nếu chọn antd Form thì cân nhắc dùng chính nó thay vì quản lý cùng giá trị bằng hai thư viện.', exercise: 'Form tạo/sửa có lỗi từng trường, lỗi server, pending và reset.' },
  { id: 'validation', title: 'Validation runtime', purpose: 'Kiểm tra dữ liệu thật khi chương trình chạy.', lab: 'Zod ở form; API vẫn phải kiểm tra đầu vào.', same: 'Đều giúp kiểm tra dữ liệu; type TypeScript không thay runtime validation.', options: [
    { name: 'Zod', difference: 'Schema dạng hàm, suy ra type TypeScript; thuận tiện cho form và parser.', href: 'https://zod.dev/' },
    { name: 'Valibot', difference: 'Schema dạng module/pipeline; API và cách composition khác Zod.', href: 'https://valibot.dev/guides/introduction/' },
    { name: 'class-validator', difference: 'Decorator trên class DTO, thường đi cùng Nest ValidationPipe và class-transformer.', href: 'https://docs.nestjs.com/techniques/validation' },
  ], decision: 'FE và BE có thể dùng giải pháp khác nhau nhưng phải cùng quy tắc hợp đồng; validate ở server là bắt buộc.', exercise: 'Gửi payload sai trực tiếp tới API, không chỉ thử lỗi trên form.' },
  { id: 'api-contract', title: 'Hợp đồng API và tài liệu', purpose: 'Thống nhất endpoint, request, response và lỗi.', lab: 'Nest Swagger xuất docs/openapi.json.', same: 'OpenAPI là đặc tả; Swagger UI là giao diện đọc/thử; generator là bước khác.', options: [
    { name: 'Nest Swagger', difference: 'Sinh OpenAPI từ decorator controller/DTO theo cách code-first.', href: 'https://docs.nestjs.com/openapi/introduction' },
    { name: 'OpenAPI viết trước', difference: 'Thiết kế YAML/JSON hợp đồng trước rồi triển khai server/client tuân theo.', href: 'https://spec.openapis.org/oas/latest.html' },
    { name: 'Swagger UI', difference: 'Hiển thị/thử hợp đồng OpenAPI; không thay bộ sinh SDK hoặc HTTP transport.', href: 'https://swagger.io/tools/swagger-ui/' },
  ], decision: 'Không xem Hey API là thay thế Swagger. Chuỗi đúng: server → OpenAPI → tài liệu và SDK/types → HTTP client.', exercise: 'Thêm một field DTO, regenerate và kiểm tra FE có nhận thay đổi kiểu không.' },
  { id: 'sdk', title: 'Sinh client từ OpenAPI', purpose: 'Giảm tự viết type và endpoint wrapper.', lab: 'openapi-typescript sinh type, adapter fetch tự viết.', same: 'Cùng dùng hợp đồng OpenAPI nhưng đầu ra không giống nhau: types, SDK, hooks hoặc nhiều ngôn ngữ.', options: [
    { name: 'Hey API', difference: 'Sinh types/SDK và tùy cấu hình plugin client/query. Cần cấu hình transport/auth, không tự có backend.', href: 'https://heyapi.dev/' },
    { name: 'openapi-typescript', difference: 'Sinh types; dùng fetch hoặc openapi-fetch để gửi HTTP. Không tự có UI hay runtime validation.', href: 'https://openapi-ts.dev/introduction' },
    { name: 'Orval', difference: 'Sinh client và có tích hợp query hooks tùy cấu hình; cần kiểm tra output và quy trình regenerate.', href: 'https://orval.dev/' },
    { name: 'OpenAPI Generator', difference: 'Nhiều generator/ngôn ngữ; TypeScript fetch là một lựa chọn. Template và toolchain khác Hey API.', href: 'https://openapi-generator.tech/docs/generators/typescript-fetch/' },
  ], decision: 'Chọn một pipeline generator chính cho mỗi API contract; không duy trì nhiều SDK tương đương nếu không có lý do.', exercise: 'So sánh output của cùng OpenAPI: types-only và SDK; không sửa tay file generated.' },
  { id: 'http', title: 'HTTP transport', purpose: 'Gửi request, header/auth, hủy request và chuẩn hóa lỗi.', lab: 'fetch wrapper.', same: 'Đều gửi HTTP, không quản lý toàn bộ cache server state.', options: [
    { name: 'fetch', difference: 'API nền tảng, phải kiểm tra response.ok và parse JSON; ít abstraction.', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
    { name: 'Axios', difference: 'Instance/interceptor và cách trả lỗi/status riêng; chuyển AbortSignal qua adapter.', href: 'https://axios-http.com/docs/intro' },
  ], decision: 'Generated SDK có thể đã chọn transport. Đừng thêm Axios chỉ để gọi lại endpoint vốn đã có fetch ổn định.', exercise: 'Thử 401/403/422/500 và abort, đưa về cùng kiểu lỗi cho UI.' },
  { id: 'cache', title: 'Server state và cache', purpose: 'Loading/error, cache, refetch và invalidate dữ liệu server.', lab: 'TanStack Query.', same: 'Cùng quản lý dữ liệu remote; không thay form draft hoặc quyền backend.', options: [
    { name: 'TanStack Query', difference: 'Query key và mutation, không phụ thuộc REST hay GraphQL transport.', href: 'https://tanstack.com/query/latest/docs/framework/react/overview' },
    { name: 'SWR', difference: 'Hook fetch/cache với mô hình key và revalidation riêng.', href: 'https://swr.vercel.app/' },
    { name: 'Apollo Client', difference: 'Chuyên GraphQL, normalized cache và subscription; không phải HTTP client REST thay thế trực tiếp.', href: 'https://www.apollographql.com/docs/react' },
  ], decision: 'Một resource nên có chủ sở hữu cache rõ ràng; không lưu cùng bản dữ liệu vào Query và global store không đồng bộ.', exercise: 'CRUD, invalidate, cancel request cũ và tách query key theo user/tenant/filter.' },
  { id: 'ui-state', title: 'UI state và URL state', purpose: 'State cục bộ, chia sẻ giữa component và lưu lựa chọn trong URL.', lab: 'useState/useReducer/Context và nuqs.', same: 'Đều giữ trạng thái nhưng phạm vi và vòng đời khác nhau; không phải cứ có state là dùng global store.', options: [
    { name: 'React state/Context', difference: 'Có sẵn, tốt cho state nhỏ và scope rõ; tự thiết kế action/state.', href: 'https://react.dev/learn/managing-state' },
    { name: 'Zustand', difference: 'Store chia sẻ bên ngoài component; cần cân nhắc SSR và scope.', href: 'https://zustand.docs.pmnd.rs/getting-started/introduction' },
    { name: 'Redux Toolkit', difference: 'Store/action và quy ước rõ hơn cho state phức tạp; nhiều khái niệm hơn.', href: 'https://redux-toolkit.js.org/introduction/getting-started' },
    { name: 'nuqs', difference: 'Đặt filter/tab/page vào query string để chia sẻ/Back/reload; không phải thay mọi global store.', href: 'https://nuqs.dev/docs' },
  ], decision: 'Chọn nơi đặt state trước: component, URL hay server cache. Các công cụ này bổ sung nhau ở phạm vi khác nhau.', exercise: 'Tách form draft, filter URL và danh sách API thành ba loại state.' },
  { id: 'auth', title: 'Authentication và authorization', purpose: 'Ai đang đăng nhập và được làm gì với tài nguyên nào.', lab: 'Cookie session backed by PostgreSQL Account/AuthSession; vẫn cần shared rate limit và vận hành production.', same: 'Cùng giải quyết identity/session, nhưng xác thực không đồng nghĩa phân quyền tenant.', options: [
    { name: 'Cognito + Amplify', difference: 'Identity managed trên AWS; client SDK và server context tích hợp với hệ thống Cognito.', href: 'https://docs.amplify.aws/nextjs/build-a-backend/auth/' },
    { name: 'Auth.js', difference: 'Tích hợp đăng nhập/provider/session trong ứng dụng; cần thiết kế backend authorization.', href: 'https://authjs.dev/' },
    { name: 'Keycloak', difference: 'Identity server có thể tự vận hành; đổi lại chịu trách nhiệm deploy, update và bảo mật.', href: 'https://www.keycloak.org/documentation' },
  ], decision: 'Chọn một nguồn identity chính. jwt-decode chỉ đọc payload, không xác minh chữ ký token. Không đặt secret trong NEXT_PUBLIC_*.', exercise: 'Test anonymous/user/owner và tenant A không đọc được dữ liệu tenant B qua API.' },
  { id: 'backend', title: 'Backend framework', purpose: 'Route HTTP, validation, DI, nghiệp vụ và quyền.', lab: 'NestJS module/controller/service/repository.', same: 'Đều có thể xây API HTTP nhưng mức abstraction khác nhau.', options: [
    { name: 'NestJS', difference: 'Module, DI, decorator và quy ước; hợp khi muốn cấu trúc rõ.', href: 'https://docs.nestjs.com/' },
    { name: 'Fastify', difference: 'HTTP framework với plugin/schema; phải tự chọn kiến trúc nghiệp vụ. Cũng có thể là adapter của Nest.', href: 'https://fastify.dev/docs/latest/' },
    { name: 'Express', difference: 'Router/middleware linh hoạt; cần tự đặt quy ước module, validation và error handling.', href: 'https://expressjs.com/' },
  ], decision: 'Framework và adapter là hai lớp: Nest có thể chạy Express hoặc Fastify. Không cần dựng ba server để học CRUD.', exercise: 'Một endpoint đi qua DTO → controller → service → repository, có test quyền và lỗi.' },
  { id: 'database', title: 'Database và ORM', purpose: 'Lưu bền vững, quan hệ, index, migration và transaction.', lab: 'PostgreSQL Docker chuẩn bị sẵn; demo vẫn in-memory.', same: 'Database lưu dữ liệu; ORM/driver là công cụ truy cập, không phải database thay thế.', options: [
    { name: 'PostgreSQL + Prisma', difference: 'SQL có quan hệ + client/schema/migrate Prisma. Chọn cho bài CRUD quan hệ sau bước in-memory.', href: 'https://www.prisma.io/docs' },
    { name: 'PostgreSQL + Drizzle', difference: 'SQL-oriented ORM với schema/query TypeScript; API khác Prisma.', href: 'https://orm.drizzle.team/docs/overview' },
    { name: 'MySQL', difference: 'Một lựa chọn SQL khác; SQL dialect, locking và vận hành khác PostgreSQL.', href: 'https://dev.mysql.com/doc/' },
    { name: 'DynamoDB', difference: 'NoSQL theo access pattern/key/index; không phải đổi connection string từ SQL là xong.', href: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html' },
  ], decision: 'Học một database SQL trước. CQRS + DynamoDB + read model SQL là kiến trúc nâng cao, không phải mặc định cho app nhỏ.', exercise: 'Thêm migration, unique/index, pagination và kiểm tra dữ liệu còn sau restart.' },
  { id: 'realtime', title: 'Realtime', purpose: 'Nhận thông báo thay đổi mà không bấm tải lại.', lab: 'Chưa triển khai dịch vụ realtime.', same: 'Cùng cập nhật UI nhưng cách truyền, auth, reconnect và consistency khác nhau.', options: [
    { name: 'Polling', difference: 'Refetch định kỳ qua HTTP, đơn giản nhưng có độ trễ và request dư.', href: 'https://tanstack.com/query/latest/docs/framework/react/reference/useQuery' },
    { name: 'SSE', difference: 'Luồng một chiều server → browser; cần xử lý reconnect và auth.', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' },
    { name: 'WebSocket / Socket.IO', difference: 'Hai chiều; Socket.IO có protocol riêng, không đồng nhất với WebSocket thuần.', href: 'https://socket.io/docs/v4/' },
    { name: 'AppSync subscriptions', difference: 'GraphQL realtime managed trên AWS, client/server cần đúng protocol và auth.', href: 'https://docs.aws.amazon.com/appsync/latest/devguide/aws-appsync-real-time-data.html' },
  ], decision: 'Chọn theo yêu cầu realtime thật; sự kiện báo thay đổi có thể chỉ invalidate cache, không thay REST CRUD.', exercise: 'Hai tab cùng mở; sau sửa ghi chú, tab còn lại nhận cập nhật, reconnect không nhân đôi event.' },
  { id: 'jobs', title: 'Background job và workflow', purpose: 'Chạy tác vụ lâu, retry, gửi mail hoặc xử lý batch ngoài request.', lab: 'Chưa có queue/workflow.', same: 'Queue, pub/sub và orchestration liên quan nhưng không thay thế trực tiếp cho nhau.', options: [
    { name: 'BullMQ + Redis', difference: 'Queue worker tự triển khai, cần vận hành Redis và worker.', href: 'https://docs.bullmq.io/' },
    { name: 'SQS + worker/Lambda', difference: 'Queue managed, cần visibility timeout, retry/DLQ và idempotency.', href: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html' },
    { name: 'Step Functions', difference: 'Điều phối nhiều bước/retry/nhánh, không phải database hay thay mọi queue.', href: 'https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html' },
  ], decision: 'Tách job khỏi HTTP khi có nhu cầu; retry phải an toàn, không gửi mail/thu tiền trùng.', exercise: 'Mock job export với trạng thái queued/running/done/failed và test xử lý trùng message.' },
  { id: 'storage', title: 'File và object storage', purpose: 'Upload/download ảnh, tài liệu, export.', lab: 'Chưa có upload production.', same: 'Đều lưu file, khác quyền truy cập, API và vận hành.', options: [
    { name: 'S3', difference: 'Object storage managed; presigned URL cho quyền có thời hạn, không đưa AWS secret xuống client.', href: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html' },
    { name: 'MinIO', difference: 'Object storage tương thích nhiều API S3, có thể tự vận hành; không mặc định giống hoàn toàn AWS.', href: 'https://docs.min.io/' },
    { name: 'Local filesystem', difference: 'Đủ cho prototype đơn máy, cần kế hoạch persistence/backup khi deploy nhiều instance.', href: 'https://nodejs.org/api/fs.html' },
  ], decision: 'Chọn storage theo môi trường; luôn giới hạn size/type/quyền và không tin filename người dùng.', exercise: 'Upload file giả lập rồi kiểm tra user khác không lấy được file private.' },
  { id: 'payment', title: 'Payment và email', purpose: 'Tích hợp dịch vụ bên ngoài với boundary và webhook rõ.', lab: 'Chưa tích hợp cổng thanh toán/email thật.', same: 'Nhiều nhà cung cấp phục vụ cùng nhu cầu, nhưng API, thị trường và quy trình xác nhận khác nhau.', options: [
    { name: 'Stripe', difference: 'Client cho checkout/Elements, server SDK giữ secret; xác minh webhook và chống xử lý trùng.', href: 'https://docs.stripe.com/payments' },
    { name: 'PayPal', difference: 'Một payment provider khác, luồng checkout/webhook và điều kiện sử dụng riêng.', href: 'https://developer.paypal.com/docs/' },
    { name: 'SES / SMTP', difference: 'Email chứ không phải payment; SES là dịch vụ AWS, SMTP là giao thức có nhiều provider.', href: 'https://docs.aws.amazon.com/ses/latest/dg/Welcome.html' },
  ], decision: 'Payment và mail là hai adapter độc lập. Học sandbox/mock trước; không xác nhận thanh toán chỉ dựa vào redirect frontend.', exercise: 'Webhook giả có chữ ký và event ID: gửi hai lần chỉ ghi nhận một lần.' },
  { id: 'files', title: 'Excel, ZIP, encoding và icon/font', purpose: 'Các khả năng bổ trợ, không phải framework chính.', lab: 'Lucide icon; chưa làm export Excel.', same: 'Excel reader, template editor, ZIP và encoding giải quyết các nhiệm vụ khác nhau.', options: [
    { name: 'SheetJS / ExcelJS', difference: 'Đọc/ghi workbook theo API riêng; cân nhắc dữ liệu, style, streaming và license trước khi chọn.', href: 'https://docs.sheetjs.com/' },
    { name: 'xlsx-populate', difference: 'Thao tác workbook/template có sẵn; không tự thay giải pháp stream cho dữ liệu lớn.', href: 'https://github.com/dtjohnson/xlsx-populate' },
    { name: 'Lucide / Font Awesome', difference: 'Bộ icon khác phong cách/cách đóng gói; SVGR lại là công cụ đổi SVG thành React component.', href: 'https://lucide.dev/guide/packages/lucide-react' },
  ], decision: 'Chỉ thêm khi có bài toán export/icon/font cụ thể; một bộ icon chính giúp UI thống nhất.', exercise: 'Export 3 dòng rồi test đúng tên cột và dữ liệu Unicode.' },
  { id: 'testing', title: 'Test', purpose: 'Chứng minh logic, API và tương tác UI đúng.', lab: 'Vitest + Supertest backend; demo Testing không đồng nghĩa đã có frontend test suite.', same: 'Test runner, component test library và browser E2E là ba vai trò khác nhau.', options: [
    { name: 'Vitest / Jest / node:test', difference: 'Chọn runner phù hợp toolchain; API mock/config/transform không hoàn toàn giống.', href: 'https://vitest.dev/guide/' },
    { name: 'Testing Library', difference: 'Test component theo cách người dùng tìm và thao tác UI; cần runner và DOM environment.', href: 'https://testing-library.com/docs/' },
    { name: 'Playwright', difference: 'Browser thật cho hành trình E2E, tốn setup/dữ liệu test hơn unit test.', href: 'https://playwright.dev/docs/intro' },
    { name: 'Supertest', difference: 'Request HTTP vào app trong test API; không kiểm tra browser layout.', href: 'https://github.com/ladjs/supertest' },
  ], decision: 'Một runner chính mỗi package; kết hợp unit/API/UI/E2E vì chúng bắt lỗi khác nhau.', exercise: 'Unit mapper + HTTP 403 + form submit + một hành trình browser.' },
  { id: 'quality', title: 'Code quality và developer tools', purpose: 'Giữ code dễ đọc, nhất quán, đúng kiểu và kiểm tra ranh giới.', lab: 'TypeScript, ESLint web, Oxlint API, Prettier API.', same: 'Formatter, linter, type checker và Git hook không thay nhau hoặc thay test.', options: [
    { name: 'ESLint / Oxlint', difference: 'Lint với bộ rule/toolchain riêng; cần kiểm tra rule/type-aware coverage thực tế.', href: 'https://oxc.rs/docs/guide/usage/linter' },
    { name: 'Prettier / Biome', difference: 'Định dạng code; Biome còn có lint, cần cân nhắc hỗ trợ rule/ngôn ngữ.', href: 'https://biomejs.dev/' },
    { name: 'Husky + lint-staged', difference: 'Chạy kiểm tra trước commit trên máy; CI vẫn phải kiểm tra vì local hook có thể bị bỏ qua.', href: 'https://typicode.github.io/husky/' },
  ], decision: 'Tránh hai formatter sửa ngược nhau. Git hook không phải rào chắn bảo mật của server.', exercise: 'Đặt lint/typecheck/test trong CI và thử một PR có lỗi cố ý.' },
  { id: 'deploy', title: 'Build, deploy và Infrastructure as Code', purpose: 'Đóng gói, cấu hình môi trường, vận hành và tái tạo tài nguyên.', lab: 'pnpm monorepo, Next/Nest; Docker PostgreSQL. Chưa deploy cloud.', same: 'Hosting, container, function runtime, IaC và local simulator là các lớp khác nhau.', options: [
    { name: 'Docker Compose / VM', difference: 'Học cách chạy web/API/DB và reverse proxy; tự chịu trách nhiệm TLS, backup, update và monitoring.', href: 'https://docs.docker.com/compose/' },
    { name: 'AWS CDK', difference: 'Định nghĩa hạ tầng bằng code rồi synth/deploy; không phải frontend SDK.', href: 'https://docs.aws.amazon.com/cdk/v2/guide/home.html' },
    { name: 'Terraform', difference: 'IaC bằng cấu hình/provider/state; có thể phục vụ mục tiêu hạ tầng tương tự nhưng workflow khác CDK.', href: 'https://developer.hashicorp.com/terraform/docs' },
    { name: 'Serverless Framework', difference: 'Cấu hình/deploy function và resource theo plugin; offline emulator không đảm bảo giống AWS tuyệt đối.', href: 'https://www.serverless.com/framework/docs' },
  ], decision: 'Dựng local trước, chọn một hướng deploy chính. Chưa tạo tài nguyên AWS, chạy migration hay phát sinh chi phí trong lượt bổ sung tài liệu này.', exercise: 'Healthcheck, secrets ngoài Git, log không lộ token, migration, backup/restore, rollback và budget alert trước cloud.' },
];

stackOptions.push(...extendedStackOptions);

export const buildStages = [
  ['1. Nền tảng', 'TypeScript, HTTP, React, Next routing/layout; tự dựng màn hình và giải thích server/client.', '/learn/structure'],
  ['2. Frontend có tương tác', 'Chọn một UI kit; form + validation, URL state, loading/error và accessibility.', '/learn/forms'],
  ['3. API local', 'Nest module/service/repository in-memory, DTO, HTTP errors và test API.', '/learn/nestjs'],
  ['4. Nối FE/BE', 'OpenAPI → chọn một generator → transport → Query cache → UI; CRUD end-to-end.', '/learn/openapi'],
  ['5. Dữ liệu bền vững', 'Một SQL database + ORM, migration/index/pagination và backup/restore; bài mở rộng, chưa có demo đầy đủ.', '/libraries'],
  ['6. Identity và quyền', 'Một identity provider, server authorization, session expiry và tenant isolation; demo auth hiện tại chỉ là nền tảng.', '/learn/auth'],
  ['7. Tích hợp optional', 'Chỉ thêm file/email/job/realtime/payment khi tính năng cần; mock trước provider thật. Chưa có demo tích hợp đầy đủ.', '/stack'],
  ['8. Deploy và vận hành', 'CI, Docker hoặc cloud, secrets, TLS, log/metrics/alert, rollback và kiểm soát chi phí. Đây là checklist học tiếp, không phải deployment đã hoàn thành.', '/stack'],
] as const;
