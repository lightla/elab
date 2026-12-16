# 023 — Pattern có chiều sâu và mô phỏng lỗi chạy được

Trạng thái: DONE

Người dùng yêu cầu chủ động hoàn thiện, không cần theo dõi từng bước. Mở rộng kiến thức/pattern ở miền thư viện sách tự thiết kế, không đọc thêm dữ liệu hoặc sao chép implementation nguồn.

Đầu ra: `/workflows` có mô phỏng deterministic in-memory theo bước cho duplicate, crash, lease, poison message, quyền, stale event và outbox; checklist invariant, contracts, crash matrix, rollback/compensation, schema evolution, kiểm thử và observability. Clock là clock giả, không phải mô phỏng đầy đủ AWS. Không bật DB/Docker/AWS, không cài package mới.

Nghiệm thu: unit/assertions cho engine, lint/build/content check, browser chọn kịch bản và kiểm tra snapshot; tài liệu ghi rõ model/pseudocode khác production. Hoàn tất local, không tự push.

Hoàn thành: `/workflows` có 8 mô phỏng, log/snapshot/queue/outbox và consumer effects. Có hướng dẫn React với bốn bài tự sửa, tài liệu backend chuyên sâu và lệnh `pnpm check:learning`. Đã kiểm tra lint/build, 55 test API, engine assertions, 58 route public và tương tác đủ 8 cases. Xem [biên bản nghiệm thu](../artifacts/023-verification.md). Không coi test in-memory là chứng minh cloud/durability/concurrency.
