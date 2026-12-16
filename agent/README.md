# Lab — Agent workspace

App hiện là Lab học Next.js + NestJS. Theo yêu cầu mới, hoàn thiện liên tục với demo nhỏ, comment giải thích lý do và nút ⓘ; không yêu cầu người học duyệt từng bước. Cafe chỉ là sample tham khảo.

Định hướng hiện tại: [Plan 004](plans/004-learning-lab.md), [Task 020 — React/FE chuyên sâu](tasks/020-react-frontend-depth.md), [Ghi chú kiến trúc](../apps/web/docs/architecture-notes.md). Các plan cafe cũ là lịch sử, không mở rộng kho/khuyến mãi hoặc nghiệp vụ quán.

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

Kiến thức rút ra từ project tham khảo phải được diễn giải chung và ví dụ tự viết. Không đưa business rules, payload/dữ liệu, tên tài nguyên thực, endpoint, ARN/account ID, credentials hoặc cấu hình riêng vào tài liệu học. Phân biệt mô hình giáo dục với bằng chứng runtime; ưu tiên tài liệu chính thức cho semantics dịch vụ.

Được giữ giải pháp/pattern kỹ thuật học từ project, không chỉ giải pháp từ tài liệu AWS. Khi giải thích, thay miền nghiệp vụ nguồn bằng một ngữ cảnh giả cụ thể và nhất quán (ví dụ thư viện sách cá nhân); không dùng ký hiệu A/B mơ hồ. Giải thích vấn đề → luồng → code minh họa → lỗi/kiểm thử → đánh đổi.

Khi làm frontend, đọc `apps/web/docs/README.md`. Quy tắc màu của ứng dụng: light theme dịu, không dùng trắng tinh (`#fff`, `#ffffff`, `white`, `text-white`, `bg-white`) cho nền, chữ, button hoặc icon. Dùng các token màu đã định nghĩa trong `apps/web/src/app/globals.css`.

1. Mốc 020 (React/FE) và 021 (kiến trúc) đã nghiệm thu; xem task mới nhất trước khi mở rộng tiếp. Người dùng cho phép multi-agent song song với phạm vi file không chồng nhau.
2. Đọc task và artifact liên quan trước khi thay đổi code.
3. Nếu có quyết định kỹ thuật mới, giải thích lý do và cập nhật artifact trước.
4. Chia task thành các bước ngắn; sau mỗi bước phải kiểm tra kết quả.
5. Theo yêu cầu mới, tự triển khai liên tục toàn app; không chờ người học duyệt từng bước. Giữ task, comment và hướng dẫn ⓘ để đọc lại.
6. Chỉ đánh dấu hoàn thành khi ứng dụng chạy được và tiêu chí nghiệm thu được kiểm chứng.

## Trạng thái

Nội dung học chỉ giữ giải pháp/công cụ trung tính; không đưa tên hệ thống, đường dẫn nội bộ hoặc báo cáo provenance vào UI, dữ liệu frontend hay tài liệu. Không thêm lời thanh minh về nguồn gốc vào bài học.

Mốc mới nhất: [024 — Nội dung học trung tính](tasks/024-neutral-learning-content.md) DONE. Không hiển thị hoặc lưu provenance trong nội dung học. `/workflows` giữ model in-memory 8 cases; thiết kế production và giới hạn được tách riêng.

Task dùng các trạng thái: `TODO`, `IN_PROGRESS`, `REVIEW`, `DONE`.

Task đầu tiên là [001 — Project setup](tasks/001-project-setup.md).
