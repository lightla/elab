# Artifact 001 — Quyết định khởi tạo workspace

**Task:** [001 — Project setup](../tasks/001-project-setup.md)  
**Trạng thái:** DRAFT — cần đọc và thống nhất trước khi chạy lệnh.

## 1. Cấu trúc thư mục

Chọn cấu trúc:

```text
moka/
├── apps/
│   ├── web/
│   └── api/
├── docs/
├── agent/
├── package.json
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

Giải thích:

- `apps/web`: ứng dụng giao diện Next.js.
- `apps/api`: ứng dụng API NestJS.
- `docs`: tài liệu mô tả sản phẩm và thiết kế.
- `agent/tasks`: danh sách bài toán cần giải quyết.
- `agent/artifacts`: tài liệu đầu ra hỗ trợ từng task.
- `package.json` ở root: thông tin project và các lệnh chạy chung.
- `pnpm-workspace.yaml`: nói cho pnpm biết những thư mục nào là package thuộc workspace.
- `pnpm-lock.yaml`: ghi lại phiên bản dependency đã resolve để các lần cài đặt nhất quán.

## 2. Vì sao đặt frontend và backend trong apps/?

Chúng là hai ứng dụng riêng, có dependency và lệnh chạy riêng. Đặt dưới `apps/` giúp nhìn rõ đây là các ứng dụng của cùng một sản phẩm, nhưng không buộc chúng phải chạy chung một process.

Ta chưa cần tạo thư mục `packages/` vì hiện tại chưa có thư viện nào cần chia sẻ giữa frontend và backend. Khi có nhu cầu thực tế, ta sẽ học cách tách shared package.

## 3. Vì sao chọn pnpm workspace?

Workspace cho phép quản lý nhiều package trong một repository bằng một package manager và một lockfile ở root.

Ví dụ sau này có thể chạy lệnh cho riêng frontend hoặc backend từ root mà không phải chuyển thư mục liên tục.

pnpm thường tiết kiệm dung lượng ổ đĩa nhờ dùng chung package store và tránh lưu nhiều bản sao dependency. Tuy nhiên, không cam kết mọi lần cài đều tiêu thụ ít băng thông hơn npm.

## 4. Phiên bản và công cụ

- Node.js hiện có trên máy tại thời điểm khảo sát: **v20.11.0**.
- npm hiện có: **10.9.7**.
- Dùng Corepack để kích hoạt pnpm nếu phiên bản Node đang cài hỗ trợ.
- Chọn phiên bản pnpm ổn định tương thích Node 20 và pin phiên bản trong cấu hình project sau khi xác nhận.
- Dùng TypeScript cho cả frontend và backend.

Không tự động nâng Node hoặc cài thêm công cụ hệ thống nếu chưa kiểm tra tương thích.

## 5. Các lựa chọn khởi tạo dự kiến

### Next.js

- Tạo app tại `apps/web`.
- Dùng TypeScript.
- Dùng App Router.
- Dùng ESLint.
- Giữ cấu hình mặc định đơn giản; chưa thêm UI framework, state library hoặc data-fetching library.

### NestJS

- Tạo app tại `apps/api`.
- Dùng TypeScript.
- Giữ cấu trúc mặc định của Nest CLI để học Module, Controller và Service.
- Chưa thêm database, ORM, authentication hay thư viện ngoài.

## 6. Các điểm cần nhớ

- Next.js và NestJS đều là ứng dụng Node.js, nhưng đảm nhiệm vai trò khác nhau.
- Next.js không thay thế backend NestJS trong kiến trúc mà ta đang chọn.
- Frontend và backend sẽ chạy bằng hai lệnh và thường ở hai port khác nhau.
- pnpm workspace không tự động biến hai app thành một ứng dụng; nó chỉ giúp quản lý package trong cùng repository.

## 7. Chưa quyết định

- Có cần dùng Turborepo hay không: **chưa cần ở giai đoạn này**.
- Có cần shared package hay không: **chưa cần cho đến khi xuất hiện nhu cầu cụ thể**.
- Có cần Docker hay không: **để sau khi học cách chạy app và database trực tiếp**.
