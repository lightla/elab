# Task 002 — Mock Menu API

**Plan:** [Plan 002 — Mock API và học frontend](../plans/002-mock-api-and-frontend.md)  
**Trạng thái:** DONE  
**Mục tiêu:** Tạo API menu bằng repository in-memory để frontend có dữ liệu gọi thử.

## Vì sao làm Task này?

Frontend cần một API ổn định để học fetch dữ liệu, loading, error và form. Dùng in-memory repository giúp tập trung vào luồng web trước khi thêm schema Prisma và migration.

## Luồng code

```text
HTTP request
  → MenuController
  → MenuService
  → MenuRepository interface
  → InMemoryMenuRepository
  → response
```

## Endpoint

| Method | URL | Mục đích |
|---|---|---|
| GET | `/menu` | Lấy danh sách món |
| GET | `/menu/:id` | Lấy một món |
| POST | `/menu` | Tạo món trong memory |
| PATCH | `/menu/:id` | Cập nhật món trong memory |
| DELETE | `/menu/:id` | Xóa món khỏi memory |

## Tiêu chí hoàn thành

- [x] Có `MenuController`, `MenuService` và `MenuRepository`.
- [x] Có `InMemoryMenuRepository` với dữ liệu mẫu.
- [x] Endpoint menu xuất hiện trong Swagger.
- [x] API trả lỗi 404 khi không tìm thấy món.
- [x] Prisma/PostgreSQL vẫn được giữ độc lập, chưa dùng cho menu.
- [x] Kiểm tra endpoint mẫu bằng HTTP client; tích hợp frontend thực hiện ở Task tiếp theo.

## Ghi chú cho người mới

Repository là lớp che giấu cách lưu dữ liệu. Hôm nay repository dùng array trong memory. Sau này có thể tạo `PrismaMenuRepository` dùng Prisma mà controller và service gần như không phải đổi.

Restart API sẽ xóa các món được tạo/sửa/xóa trong memory và trả về dữ liệu mẫu ban đầu.
