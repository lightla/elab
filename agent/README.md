# Lab — Agent workspace

App hiện là Lab học Next.js + NestJS. Theo yêu cầu mới, hoàn thiện liên tục với demo nhỏ, comment giải thích lý do và nút ⓘ; không yêu cầu người học duyệt từng bước. Cafe chỉ là sample tham khảo.

Định hướng hiện tại: [Plan 004](plans/004-learning-lab.md), [Task 016](tasks/016-learning-lab.md). Các plan cafe cũ là lịch sử, không mở rộng kho/khuyến mãi hoặc nghiệp vụ quán.

## Cấu trúc

```text
agent/
├── README.md
├── tasks/
│   ├── README.md
│   └── 001-project-setup.md
└── artifacts/
    ├── README.md
    └── 001-setup-decisions.md
```

- **Task**: mô tả bài toán cần giải quyết, mục tiêu học tập, các bước thực hiện và điều kiện hoàn thành.
- **Artifact**: tài liệu/đầu ra cụ thể giúp giải quyết hoặc xác nhận task. Ví dụ: quyết định kiến trúc, sơ đồ luồng, checklist kiểm thử.
- **Không coi task là lệnh cho AI làm hết**: task là hướng dẫn để người học và AI cùng làm. Mỗi bước cần giải thích trước khi thực hiện.

## Quy tắc làm việc

Khi làm frontend, đọc `apps/web/docs/README.md`. Quy tắc màu của ứng dụng: light theme dịu, không dùng trắng tinh (`#fff`, `#ffffff`, `white`, `text-white`, `bg-white`) cho nền, chữ, button hoặc icon. Dùng các token màu đã định nghĩa trong `apps/web/src/app/globals.css`.

1. Task chính hiện tại là 016. Người dùng cho phép multi-agent song song với phạm vi file không chồng nhau.
2. Đọc task và artifact liên quan trước khi thay đổi code.
3. Nếu có quyết định kỹ thuật mới, giải thích lý do và cập nhật artifact trước.
4. Chia task thành các bước ngắn; sau mỗi bước phải kiểm tra kết quả.
5. Theo yêu cầu mới, tự triển khai liên tục toàn app; không chờ người học duyệt từng bước. Giữ task, comment và hướng dẫn ⓘ để đọc lại.
6. Chỉ đánh dấu hoàn thành khi ứng dụng chạy được và tiêu chí nghiệm thu được kiểm chứng.

## Trạng thái

Task dùng các trạng thái: `TODO`, `IN_PROGRESS`, `REVIEW`, `DONE`.

Task đầu tiên là [001 — Project setup](tasks/001-project-setup.md).
