# Task hiện tại

- [024 — Nội dung học trung tính](024-neutral-learning-content.md): DONE.

- [023 — Workflow chuyên sâu và mô phỏng lỗi](023-workflow-depth.md): DONE. 8 kịch bản chạy được, hướng dẫn FE/BE và nghiệm thu local.

- [022 — Pattern kỹ thuật với domain giả](022-portable-solution-patterns.md): DONE. Ví dụ thư viện sách tự thiết kế, không sao chép business/source/config.

- [021 — Kiến trúc và tài liệu](021-architecture-study.md): DONE.

- [020 — React và frontend chuyên sâu](020-react-frontend-depth.md): DONE. 52 bài / 8 chặng, hook guide và nghiệm thu browser/build.

- [019 — Bản đồ thư viện và lựa chọn full-stack](019-full-stack-options.md): DONE. 20 nhóm lựa chọn, 159 package trực tiếp, mục đích và bằng chứng, roadmap 8 chặng.

- [018 — Cấu trúc app và mở rộng 24 bài](018-foundations-and-expanded-labs.md): DONE, được kế thừa/mở rộng bởi 020.

- [016 — Learning Lab](016-learning-lab.md): DONE. 12 bài, cafe ở sample, demo/comment/ⓘ/code example, thư viện thực tế và nghiệm thu đầy đủ.
- [017 — Pattern từ repo tham khảo](017-reference-patterns.md): DONE.
- [Plan 004](../plans/004-learning-lab.md) là định hướng hiện hành. Không triển khai thêm backlog cafe bên dưới.

## Backlog cafe lịch sử (đã được thay thế)

Danh sách công việc được chia nhỏ từ `docs/PROJECT_OVERVIEW.md`. Đây là lộ trình định hướng, không phải danh sách cần làm một mạch.

| ID | Task | Kết quả chính | Trạng thái |
|---|---|---|---|
| 001 | [Project setup](001-project-setup.md) | Workspace pnpm, Next.js frontend và NestJS backend chạy độc lập | IN_PROGRESS |
| 002 | [Mock Menu API](002-mock-menu-api.md) | API menu in-memory để frontend gọi qua Swagger/OpenAPI | DONE |
| 003 | [Next.js routing theo mô hình cafe](003-next-cafe-routing.md) | Route `/menu` và `/menu/[id]` theo App Router | IN_PROGRESS |
| 004 | [Học layout trang chủ Next.js](004-home-layout-learning.md) | Hiểu layout qua các component nhỏ | IN_PROGRESS |
| 002 | Tìm hiểu cấu trúc Next.js | Hiểu App Router, page, layout, component và luồng render | TODO |
| 003 | Tìm hiểu cấu trúc NestJS | Hiểu module, controller, service và dependency injection | TODO |
| 004 | Frontend gọi Backend | Tạo API đơn giản và gọi API từ Next.js | TODO |
| 005 | Thiết kế dữ liệu menu | Hiểu Category, MenuItem và quan hệ dữ liệu trước khi tạo database | TODO |
| 006 | Kết nối PostgreSQL và Prisma | Kết nối database, hiểu schema và migration | TODO |
| 007 | Xem danh sách danh mục | API đọc danh mục và hiển thị trên giao diện | TODO |
| 008 | Tạo danh mục | Form, validation, API tạo mới và lưu database | TODO |
| 009 | Sửa và xóa danh mục | Hoàn thiện CRUD và xử lý các trường hợp lỗi | TODO |
| 010 | Quản lý món đồ uống | CRUD món, giá bán, trạng thái và liên kết danh mục | TODO |

Sau task 010 mới tiếp tục phân rã các phần nhân viên, xác thực, bàn, order và thanh toán. Không tạo task chi tiết cho các phân hệ xa trong tương lai khi yêu cầu còn chưa rõ.

## Quy tắc cập nhật

- Chỉ task hiện tại được đặt `IN_PROGRESS`.
- Khi hoàn thành, ghi lại kết quả, cách kiểm tra và điều người học đã hiểu.
- Nếu phát sinh việc mới, thêm task sau khi thống nhất phạm vi; không nhồi thêm tùy tiện vào task đang làm.
