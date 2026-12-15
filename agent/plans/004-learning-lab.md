# Plan 004 — Lab học Next.js + NestJS

Trạng thái: DONE

Thay thế mục tiêu xây toàn bộ sản phẩm cafe của Plan 003 theo yêu cầu mới. Giữ code cafe trong sample làm ví dụ full-stack, không mở rộng nghiệp vụ cafe nữa.

## Nghiệm thu

- Tên hiển thị và package là Lab; trang học public, sample có auth riêng.
- Cafe được gom vào `apps/web/src/app/sample`, `components/sample`, `apps/api/src/sample`.
- Chín chủ đề: Routing/Layout, Component/Props, State/Reducer, Effect/Cleanup, Form/Validation, HTTP/CRUD, NestJS/DI, Swagger/Generate, Auth/Guard.
- Ba bài bổ sung từ repo tham khảo: Feature-first/API Adapter, URL state với nuqs, thông báo với Sonner. Tập trung mục đích thư viện, không so sánh phiên bản.
- Code example chia nhỏ trong từng bài và từng nhóm thư viện, có giải thích/source path. Seed auth owner/owner.
- Demo tương tác, giải thích ⓘ, source path, code mẫu và bài tập có tiêu chí quan sát.
- Form thực tế dùng React Hook Form + Zod và UI input/field dùng lại được.
- API demo dùng TanStack Query cho cache/request và mutation; cancellation và error/retry có thể thử.
- Nest API notes in-memory, DTO response/request Swagger, generate types sử dụng thật ở frontend.
- Rà soát tất cả dependency hiện tại, tài liệu nguồn chính thức, tránh tự viết lại chức năng thư viện đã có.
- Light theme dịu không trắng tinh; accessible/responsive; build/lint/test và kiểm tra browser.
- Giữ PostgreSQL và dữ liệu cũ an toàn, không bắt buộc DB khi học mock API.

## Task hiện tại

[016 — Chuyển Lab và tích hợp demo](../tasks/016-learning-lab.md)

Nghiệm thu: [artifact 016](../artifacts/016-completion-audit.md). 12 bài, code example theo phần, thư viện thực tế, sample riêng, test/build/lint/generate/browser đã kiểm chứng.
