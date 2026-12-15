# Task 001 — Khởi tạo workspace Moka

**Trạng thái:** IN_PROGRESS  
**Độ khó:** Cơ bản  
**Mục tiêu:** Tạo bộ khung frontend và backend tối thiểu, chưa làm chức năng nghiệp vụ.

## 1. Bài toán

Moka cần có hai ứng dụng riêng:

- **Frontend:** Next.js — nơi người dùng nhìn thấy giao diện và thao tác.
- **Backend:** NestJS — nơi cung cấp API và xử lý nghiệp vụ.

Ta muốn quản lý chúng trong cùng một repository và dùng **pnpm** để quản lý package.

Cấu trúc mục tiêu:

```text
moka/
├── apps/
│   ├── web/              # Next.js frontend
│   └── api/              # NestJS backend
├── docs/                 # Tài liệu dự án
├── agent/                # Tasks và artifacts phục vụ quá trình học
├── package.json          # Script chung ở root
├── pnpm-workspace.yaml   # Khai báo workspace
└── pnpm-lock.yaml        # Khóa phiên bản dependency
```

Đây là cấu trúc dự kiến cho giai đoạn đầu, chưa cần package dùng chung hay monorepo tooling phức tạp.

## 2. Vì sao dùng pnpm?

pnpm là package manager giống npm. Nó cài đặt package, quản lý dependency và chạy script.

pnpm có cơ chế content-addressable store và liên kết package, giúp tránh lưu nhiều bản sao dependency giống nhau giữa các project trên cùng máy. Vì vậy thường tiết kiệm dung lượng ổ đĩa và cài đặt nhanh hơn trong nhiều trường hợp.

**Lưu ý:** không nên hiểu pnpm là chắc chắn tải ít dữ liệu Internet hơn npm trong mọi lần cài. Lượng dữ liệu tải phụ thuộc package, cache và lockfile. Lợi ích nổi bật của pnpm là cách quản lý store và dung lượng lưu trữ.

## 3. Task này sẽ làm những gì?

Làm lần lượt, không gộp tất cả thành một lệnh dài:

1. Kiểm tra Node.js và bật pnpm bằng Corepack.
2. Tạo cấu hình workspace pnpm ở thư mục gốc.
3. Khởi tạo Next.js trong `apps/web`.
4. Chạy frontend và xem trang mặc định.
5. Khởi tạo NestJS trong `apps/api`.
6. Chạy backend và kiểm tra endpoint mặc định.
7. Tạo script root để chạy từng app thuận tiện.
8. Kiểm tra Git status và ghi lại cấu trúc cuối cùng.

Mỗi bước sẽ được giải thích và kiểm tra trước khi chuyển sang bước tiếp theo. Không chạy generator hoặc cài package khi chưa hiểu nó tạo ra gì.

## 4. Ngoài phạm vi task này

Chưa làm các việc sau:

- PostgreSQL, Prisma hoặc thiết kế database.
- Đăng nhập, JWT, phân quyền.
- CRUD menu hoặc bất kỳ nghiệp vụ quán cà phê nào.
- Docker, Redis, queue, WebSocket.
- UI design system hoặc cài thư viện component.
- CI/CD và deploy.

Lý do: task hiện tại chỉ nhằm hiểu cách khởi tạo và chạy hai ứng dụng độc lập.

## 5. Kiến thức cần hiểu sau task

- Node.js là gì? npm/pnpm là gì?
- Package.json dùng để làm gì?
- Dependency và devDependency khác nhau thế nào?
- pnpm workspace giải quyết vấn đề gì?
- Next.js chịu trách nhiệm phần nào?
- NestJS chịu trách nhiệm phần nào?
- Frontend và backend chạy ở hai process/port khác nhau nghĩa là gì?
- Một request từ trình duyệt sẽ đi tới frontend hay backend?

## 6. Tiêu chí nghiệm thu

- [ ] pnpm chạy được trong terminal.
- [ ] Workspace được khai báo ở root.
- [ ] Next.js app chạy được trong `apps/web`.
- [ ] NestJS app chạy được trong `apps/api`.
- [ ] Có thể chạy từng app bằng script pnpm.
- [ ] Không cài database hoặc thư viện ngoài phạm vi.
- [ ] Người học giải thích được vai trò của từng thư mục và file cấu hình chính.

## 7. Cách phối hợp

Ở mỗi bước, trợ lý cần:

1. Nói rõ mục đích của bước.
2. Giải thích lệnh sắp chạy và những file dự kiến được tạo.
3. Chạy một bước nhỏ.
4. Đọc kết quả thực tế và giải thích.
5. Đặt câu hỏi kiểm tra hiểu biết khi phù hợp.

Không tự ý làm hết task trong một lượt. Chỉ tiếp tục khi người học đã xem và hiểu bước hiện tại.

## 8. Artifact liên quan

Đọc [001 — Setup decisions](../artifacts/001-setup-decisions.md) trước khi bắt đầu.
