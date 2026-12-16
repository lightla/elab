# 022 — Giải pháp kỹ thuật với domain giả dễ hiểu

Trạng thái: DONE

Mục tiêu: giữ kiến thức/pattern kỹ thuật học từ các hệ thống, nhưng thay miền nghiệp vụ bằng thư viện sách cá nhân tự thiết kế. Không sao chép code, quy tắc, cấu hình hay dữ liệu nguồn; không viết giải thích mơ hồ A/B.

Đầu ra: tài liệu có vấn đề, flow, code/pseudocode có nhãn, lỗi/kiểm thử và đánh đổi cho upload ảnh bìa, import danh mục, quyền tài liệu, webhook/read model, export và UI async. Chỉ bổ sung kiến thức; không tuyên bố các endpoint/adapter này đã có trong app. Không bật AWS, Docker hoặc PostgreSQL.

Đã tạo `apps/api/docs/solution-patterns.md` với 6 pattern, liên kết từ docs API/file workflows/stack options. Đã ghi quy tắc sử dụng domain giả cụ thể vào agent entrypoint. Kiểm tra đủ 6 mục, local Markdown links, diff whitespace và quét cơ bản identifier/credential pattern PASS; không coi là secret audit toàn diện. Đối chiếu semantics presign/S3 notification/SQS partial batch/Step Functions với tài liệu AWS chính thức. Không thay runtime/dependency; pseudocode chưa compile/run vì là trích đoạn hợp đồng có helper giả định.
