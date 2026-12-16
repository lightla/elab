# Học theo vai trò và lựa chọn

Chọn một công cụ chính mỗi vai trò, hiểu các lựa chọn giống/khác nhau ở đâu. Không cần cài tất cả.

- `/stack`: 25 nhóm FE/BE/hạ tầng với mục đích, khác biệt, tài liệu chính thức, tiêu chí và bài tập.
- `/libraries`: thư viện thực sự cài trong Lab và code example.
- `src/lib/tool-catalog.json`: danh sách tên công cụ để tra cứu.
- `src/lib/tool-purpose.ts`: giải thích nhiệm vụ từng công cụ.

## Không nhầm tầng

OpenAPI là hợp đồng; Swagger UI giúp đọc/thử. Hey API/Orval sinh client; openapi-typescript sinh type. fetch/Axios là transport; TanStack Query quản lý cache. Công cụ khác vai trò có thể bổ sung nhau.

UI kit có thể chọn shadcn, Ant Design hoặc MUI. Material Design là hệ thiết kế; MUI là implementation React. So sánh cùng loại component, theme, accessibility và SSR. Chọn một hướng UI chính.

SQL và ORM, form và schema, queue và workflow, identity và authorization là các lớp khác nhau. PostgreSQL/MySQL có khác biệt về dialect, locking và migration.

## Tự triển khai

Nền tảng → FE → API local → hợp đồng → database → quyền → tích hợp optional → deploy/vận hành. Chặng nâng cao là roadmap, chưa mặc định có demo.

[Pattern thư viện sách](../../api/docs/solution-patterns.md) có bài toán, luồng, pseudocode, test và đánh đổi. [File workflows](../../api/docs/aws-file-workflows.md) tách upload/import, presign/authorization, queue/handler và retry/idempotency. [Workflow Lab](workflow-lab.md) hướng dẫn đọc demo từ React.
