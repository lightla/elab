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

Project Studio đã triển khai luồng local-first từ idea → Blueprint v2/editor → previewable starter ZIP → execution guide/milestone → session resume; có account-owned API và opt-in local-to-cloud sync cùng backup import/export. Evidence nền tảng ở [041](artifacts/041-project-studio-acceptance-report.md)–[046](artifacts/046-local-cloud-sync.md). Acceptance report mới nhất [047](artifacts/047-project-studio-full-acceptance.md) ghi rõ kết quả chạy lại ngày 2026-12-18: các deterministic checks và diff/syntax checks PASS, nhưng full build/lint/typecheck/browser/API/DB matrix chưa thể chạy trong runtime hiện tại do Node.js 20.11.0 (<22.12.0), pnpm và workspace executables không có. Không coi các kết quả lịch sử ở 041–046 là lần chạy mới.

Roadmap sau Task 8: P0 khôi phục reproducible release gates trên supported Node/pnpm và chạy clean-room generated-starter matrix + DB staging tests; P1 hoàn thiện vận hành (distributed throttling, retention/cleanup, backup/restore, multi-device soak); P2 automated milestone runner an toàn, field-level merge và accessibility audit. Chi tiết và giới hạn xem artifact 047.
