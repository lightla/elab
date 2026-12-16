# 023 — Quyết định triển khai

Không mở thêm nghiệp vụ sản phẩm. Thư viện sách chỉ là domain giả để giải thích rõ job, row operation, object và membership. Giải pháp giữ tính độc lập khỏi sản phẩm nguồn.

Mô phỏng deterministic có clock giả và state snapshots cho phép tự thử mà không AWS/PostgreSQL. Nó minh họa các điểm lỗi/invariant, không chứng minh IAM, network delivery, distributed atomicity, concurrency hoặc độ bền sau process restart. Engine phải thực sự chuyển state và có test, không chỉ đổi nhãn một danh sách slide.

Tách engine thuần, UI trình duyệt và dữ liệu hướng dẫn. Fault injection có chủ ý: duplicate không tăng effect count; crash sau ghi trước ack không ghi trùng; lease recovery cần fencing/cơ chế conditional commit trong model; outbox dispatcher retry không mất intent nhưng vẫn có thể publish trùng; stale revision không ghi đè bản mới; quyền bị từ chối trước side effect.

Các demo không gửi request backend/cloud, không log payload thật. Docs giải thích contracts, invariants, failure matrix, retries, test oracle và tiêu chí chọn synchronous/queue/workflow. Không dùng số lượng tài liệu thay mức độ xác minh.
