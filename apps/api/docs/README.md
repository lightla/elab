# Backend Lab

NestJS API phục vụ các bài thực hành, không cần PostgreSQL để chạy mock.

```bash
pnpm dev:api
pnpm --filter api test
pnpm --filter api build
pnpm api:generate
```

API port 20482. Swagger `/docs`, OpenAPI `/docs-json`. Generate xuất schema offline và tạo type frontend; không sửa generated file bằng tay.

## Cấu trúc

- `src/lab`: notes CRUD public, DTO Swagger, service validation, repository DI in-memory và test.
- `src/auth`: session cookie HttpOnly 8 giờ, hash scrypt, guard/role. Seed học tập `owner / owner`. Ngoại lệ password ngắn chỉ ở seed nội bộ.
- `src/sample`: menu, danh mục, bàn/order/thanh toán và cấu hình cafe. Các endpoint dưới `/sample` cần session; quyền kiểm tra tại backend.
- `src/prisma`: adapter chuẩn bị cho bài DB, chưa nối AppModule startup.
- `src/export-openapi.ts`: xuất hợp đồng từ controller/DTO không cần chạy server dev.

Notes dùng `GET/POST /lab/notes`, `GET/PATCH/DELETE /lab/notes/:id`. List hỗ trợ `fail=true` mô phỏng 503 và `delayMs` tối đa 2000 để học loading/cancellation. Đây là API học tập local, dữ liệu reset khi restart. Request xóa thành công trả 204; title sai trả 400, id thiếu trả 404.

Controller nhận HTTP → service bảo vệ quy tắc → repository lưu dữ liệu. `@ApiProperty` chỉ mô tả schema, không tự validate. Service hiện có validation runtime và whitelist trường; test xác nhận dữ liệu sai bị từ chối. [Mục đích các thư viện backend](libraries.md).

Docker PostgreSQL vẫn dùng cấu hình storage cũ để bảo toàn dữ liệu. Chỉ bật `pnpm db:up` nếu học database; không phải điều kiện chạy các demo hiện tại.
