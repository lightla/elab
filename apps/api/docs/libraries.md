# Thư viện backend: từ HTTP tới dữ liệu

Audit FINAL ngày 2026-12-15 từ manifest, cấu hình, module graph và source/test. Trọng tâm là mục đích, cách dùng và khi nào chưa cần từng thư viện; phân biệt import trực tiếp với công cụ và dependency hỗ trợ framework. Lab notes nằm ở `src/lab/`, cafe ở `src/sample/`, auth dùng chung ở `src/auth/`. Frontend cafe nằm ở `apps/web/src/app/sample/` và `apps/web/src/components/sample/`. Mock đang chạy bằng bộ nhớ; Prisma/PostgreSQL là phần học tùy chọn.

## 1. HTTP, module và dependency injection

| Package | Vai trò và bằng chứng | Quyết định học / khi chưa cần |
| --- | --- | --- |
| `@nestjs/common` | Decorator Module/Controller/Injectable, guard, exception trong source | Controller nhận HTTP; service giữ quy tắc; không dồn logic vào route. |
| `@nestjs/core` | `NestFactory.create(AppModule)` ở main; container DI | Nest tạo và nối provider theo module; không tự `new` service để né container. |
| `@nestjs/platform-express` | Adapter mặc định của app Nest hiện tại | Nest chạy trên Express; dùng Request/Response cho cookie khi cần, không viết thêm Express server song song. |
| `reflect-metadata` | Hỗ trợ metadata decorator cho hệ Nest; không thấy import ứng dụng riêng | Liên quan `emitDecoratorMetadata` và DI, không phải database reflection hay validator. Không xóa chỉ vì không thấy import ở main. |
| `rxjs` | Dependency hỗ trợ cơ chế Observable của Nest; chưa thấy pipeline RxJS riêng | Học Observable khi dùng interceptor/stream; Promise đủ cho CRUD hiện tại. Không chuyển mọi hàm async sang RxJS. |

DI nghĩa là service khai báo thứ nó cần và container cung cấp. Ví dụ `MenuModule` đăng ký `MENU_REPOSITORY` bằng `useExisting: InMemoryMenuRepository`; `MenuService` inject token đó. Interface TypeScript bị xóa khi chạy nên cần token runtime. `useExisting` dùng chung instance đã đăng ký, không tạo repository thứ hai. Khi thay database, đổi implementation và giữ quy tắc ở service. Nguồn: [providers](https://docs.nestjs.com/providers), [custom providers](https://docs.nestjs.com/fundamentals/custom-providers), [modules](https://docs.nestjs.com/modules), [platform](https://docs.nestjs.com/first-steps), [reflect-metadata](https://github.com/rbuckton/reflect-metadata), [RxJS](https://rxjs.dev/guide/overview).

Express không là dependency trực tiếp riêng trong manifest; adapter đem vào runtime. `@types/express` chỉ là type. Auth controller dùng `@Res({ passthrough: true })` để đặt cookie và vẫn trả body cho Nest; tránh vô tình làm mất luồng response tự động. Nguồn: [Nest controllers](https://docs.nestjs.com/controllers), [Express API](https://expressjs.com/en/5x/api.html).

## 2. Swagger là tài liệu hợp đồng, không phải validation

| Package | Vai trò thực tế | Thực hành |
| --- | --- | --- |
| `@nestjs/swagger` | main tạo DocumentBuilder/createDocument/setup; DTO/controller có metadata | Mô tả body, response, lỗi, auth; mở `/docs` để thử, `/docs-json` để generate type web. |
| `swagger-ui-express` | Dependency phục vụ Swagger UI với Express; source gọi SwaggerModule thay vì import trực tiếp | UI giúp đọc/gửi HTTP, không làm endpoint an toàn hoặc kiểm tra nghiệp vụ. |

`@ApiProperty` không tự kiểm tra request. `main.ts` hiện chưa có global ValidationPipe; manifest chưa có `class-validator`, `class-transformer` hoặc Zod backend. Service đang kiểm tra thủ công, ví dụ menu kiểm tra name/price/category và field lạ. Khi thêm endpoint phải có runtime validation tương ứng, không chỉ DTO type. Có thể học Pipe/schema ở bài riêng; không ghi những thư viện chưa cài là đang dùng. Guard vẫn kiểm tra quyền ở server dù UI đã ẩn nút. Nguồn: [Nest OpenAPI](https://docs.nestjs.com/openapi/introduction), [types/parameters](https://docs.nestjs.com/openapi/types-and-parameters), [validation](https://docs.nestjs.com/techniques/validation), [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express).

Luồng hiện tại: DTO/response metadata → `pnpm api:generate` ở root → `docs/openapi.json` → `apps/web/src/lib/generated/api.d.ts` → `components['schemas']['NoteDto']` trong NotesDemo. Script build API rồi chạy exporter `src/export-openapi.ts` đã biên dịch: tạo Nest app, xuất schema và đóng app, không listen HTTP; không cần bật API dev hoặc PostgreSQL. Swagger UI `/docs` và `/docs-json` để đọc/thử trực tiếp vẫn cần server đang chạy. Generated type không phải runtime validator, không tự tạo HTTP client. Sửa DTO rồi generate lại và thử request đúng/sai. Xem [tài liệu frontend](../../web/docs/libraries.md).

Auth seed là `owner` / `owner`. Constructor gọi helper private `createAccount(..., 1)` chỉ để tạo seed; public `create` luôn truyền minimumLength 8, giữ mật khẩu tài khoản mới ở 8–128 ký tự. Không có biến môi trường cấu hình mật khẩu seed. Mật khẩu vẫn được hash bằng scrypt với salt riêng; ngoại lệ seed không nới validation API tạo tài khoản.

## 3. Persistence tùy chọn: Prisma và PostgreSQL

| Thành phần | Hiện trạng | Khi dùng / điều cần tránh |
| --- | --- | --- |
| `@prisma/client` | `PrismaService extends PrismaClient`; có connect/disconnect lifecycle | Client truy vấn được generate từ schema. Chỉ tích hợp khi có model và repository persistence; không tạo client mỗi request. |
| `prisma` | CLI devDependency; script generate/migrate/studio | Generate client sau đổi schema; migration ghi thay đổi DB. Không dùng `migrate dev` như quy trình deploy production. |
| PostgreSQL | Docker `postgres:16-alpine`, host port 20483, named volume | DB server ngoài npm; cần khi học persistence, transaction, constraint. Không cần khởi động cho mock hiện tại. |

`AppModule` import AuthModule, SampleModule và LabModule, không nối PrismaModule vào startup; `schema.prisma` có generator `prisma-client-js`, datasource `postgresql`, chưa có model nghiệp vụ. Menu dùng InMemoryMenuRepository; Lab notes và các service mock giữ state trong bộ nhớ. Restart API mất dữ liệu mock và phiên, dù PostgreSQL có volume. Không mô tả app đang lưu CRUD bằng Prisma chỉ vì có PrismaService.

Khi làm bài DB: khai báo model và unique/foreign key phù hợp → generate → migration local → viết repository → nối module → kiểm tra restart vẫn giữ dữ liệu. Dùng transaction khi nhiều thao tác phải cùng thành công; database constraint bổ sung cho validation service. Không expose DATABASE_URL cho browser hoặc đưa credential production vào Git. Datasource URL trong schema cấu hình nơi client kết nối.

```bash
pnpm db:up
pnpm --filter api db:generate
# Chỉ chạy sau khi có thay đổi model và cấu hình DATABASE_URL local:
pnpm --filter api db:migrate --name ten_thay_doi
pnpm --filter api db:studio
```

Nguồn: [Prisma client](https://www.prisma.io/docs/orm/prisma-client), [generate](https://www.prisma.io/docs/orm/reference/prisma-cli-reference#generate), [migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production), [PostgreSQL tutorial](https://www.postgresql.org/docs/16/tutorial.html).

## 4. Test: kiểm tra kết quả quan sát được

| Package | Vai trò và cấu hình | Cách học thực tế |
| --- | --- | --- |
| `vitest` | Runner/assert/mock; unit config chọn `**/*.spec.ts`, e2e chọn `**/*.e2e-spec.ts`; globals bật | Test service gồm thành công, input sai, trạng thái/quyền sai; await các thao tác async. Không gọi đây là Jest. |
| `vite` | Nền transform/resolve cho Vitest; config bật `resolve.tsconfigPaths` | Không phải server Nest production; chưa có frontend Vite trong repo. |
| `@nestjs/testing` | Test/TestingModule trong spec và e2e | Tạo container gần cách app nối DI; override provider khi kiểm thử cô lập. |
| `supertest` | Test gửi HTTP tới Nest app, gồm auth HTTP và e2e | Kiểm tra status/body/cookie/guard, không chỉ gọi service; đóng app sau test. |
| `@types/supertest` | Kiểu TypeScript cho helper HTTP | Không chạy test thay Supertest. |
| `@vitest/coverage-v8` | Provider cho `test:cov` | Coverage cho biết code đã chạy qua, không chứng minh assert hoặc nghiệp vụ đúng. Không tự đặt mục tiêu 100% thay test có ý nghĩa. |

Nguồn: [Vitest](https://vitest.dev/guide/), [coverage](https://vitest.dev/guide/coverage), [Vite](https://vite.dev/guide/), [Nest testing](https://docs.nestjs.com/fundamentals/testing), [Supertest](https://github.com/forwardemail/supertest).

```bash
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api test:cov
```

Đây là các lệnh để học/kiểm chứng, không phải kết quả đã chạy trong audit tài liệu. Mock bộ nhớ không kiểm chứng SQL/transaction; khi có Prisma repository phải bổ sung integration test với DB phù hợp.

## 5. Lint, format, compile và deploy

| Package | Vai trò và bằng chứng | Quyết định thực hành |
| --- | --- | --- |
| `typescript` | Compiler: NodeNext/ES2023, strict, decorator metadata, sourceMap | `tsconfig.build.json` chỉ build src, bỏ spec; import `.js` trong TS phù hợp ESM output. Typecheck không validate request. |
| `@types/node` | Kiểu Node APIs | Giúp compiler hiểu API Node; runtime Node là chương trình thực thi ứng dụng. |
| `@types/express` | Kiểu Request/Response cho controller | Phân biệt với Express runtime của adapter. |
| `@nestjs/cli` | `nest start --watch`, `nest build`, debug/deploy scripts | Công cụ chạy/build, không phải business runtime; đọc output build trước khi quyết định entrypoint deploy. |
| `@nestjs/schematics` | Collection được chọn trong nest-cli.json | Sinh bộ khung, không thay thiết kế module hoặc test; không cần generate nếu sửa ít dòng. |
| `@nestjs/mau` | DevDependency hỗ trợ lựa chọn triển khai Mau; có `nest deploy` script | Không thấy cấu hình triển khai hoặc bằng chứng app đã deploy. Chỉ học khi cần hosting, không cần cho CRUD local. |
| `oxlint` | `lint: oxlint --type-aware src/ test/` | `.oxlintrc.json` bật no-floating-promises, tắt no-explicit-any; lint không sửa mọi lỗi type hoặc test. |
| `oxlint-tsgolint` | Hỗ trợ lint dùng thông tin kiểu cho `--type-aware` | Tooling, không import trong controller; không nhầm với compiler build. |
| `prettier` | `format --write` src/test; singleQuote, trailingComma all | Chỉ định dạng; lệnh format có sửa file, dùng khi thực sự muốn format. |
| `source-map-support` | DevDependency đã khai báo; không thấy đăng ký trực tiếp trong source/test | Hỗ trợ stack trace map về TS khi được bật; không khẳng định chỉ cài là trace đã map. TS đang phát sourceMap. |

Nguồn: [TypeScript](https://www.typescriptlang.org/docs/), [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped), [Nest CLI](https://docs.nestjs.com/cli/overview), [schematics](https://github.com/nestjs/schematics), [Mau](https://docs.nestjs.com/deployment), [Oxlint type aware](https://oxc.rs/docs/guide/usage/linter/type-aware.html), [Prettier](https://prettier.io/docs/), [source-map-support](https://github.com/evanw/node-source-map-support).

```bash
pnpm --filter api lint
pnpm --filter api build
```

Root dùng pnpm workspace để quản lý hai app; lockfile giúp cài dependency nhất quán. `pnpm -r build` build các app, không tự chạy lint/test. `dependencies` cần cho runtime hoặc tài nguyên được import; `devDependencies` dành cho công cụ build/test nhưng môi trường build vẫn cần cài chúng. Chưa có kết quả build/test mới trong audit này. Nguồn: [pnpm workspaces](https://pnpm.io/workspaces), [package manifest](https://pnpm.io/package_json).

## 6. Những thứ không nên gọi nhầm là thư viện đang dùng

`node:crypto` là module tích hợp của Node (scrypt/randomUUID), không phải bcrypt; `fetch` ở browser không phải Axios; auth tự xử lý cookie/session không chứng minh đã dùng Passport hay cookie-parser. Chưa khai báo class-validator/class-transformer, Jest hoặc database driver `pg` trực tiếp. Dependency bắc cầu có thể tồn tại trong lockfile nhưng không đồng nghĩa app chủ động sử dụng API của nó. Nguồn: [Node crypto](https://nodejs.org/api/crypto.html).

`nuqs` và `sonner` là dependency frontend: đồng bộ state vào URL và phản hồi thao tác bằng toast. Chúng không thay validation, quyền hoặc HTTP status ở Nest. API phải trả lỗi rõ ràng để UI hiển thị; filter từ URL vẫn cần được kiểm tra ở server.

Nhóm thư viện trong hai manifest công ty được người dùng nêu có vai trò khác nhau: Amplify tích hợp khả năng AWS; AppSync là dịch vụ GraphQL/realtime; Apollo quản lý GraphQL client/cache; Stripe tích hợp thanh toán; Hey API generate đầu ra từ OpenAPI; Axios gửi HTTP. Chúng không phải dependency backend Lab. Xem [bảng mục đích và nguồn chính thức](../../web/docs/libraries.md#6-liên-hệ-nhóm-thư-viện-trong-manifest-công-ty). Package survey private chưa có mô tả API được cung cấp nên không suy đoán chức năng hoặc đọc credentials/code công ty.

Bài tập nên đi theo thứ tự controller/service/DI → HTTP lỗi và quyền → Swagger/type generation → test service và HTTP → database tùy chọn. Khi giới thiệu thư viện mới, ghi rõ nó thay phần tự viết nào, kiểm tra gì khi lỗi và khi nào chưa cần dùng.
