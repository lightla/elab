# 032 — Project Studio và Safe Project Generator

Status: DONE

## Bài toán

Build with Moka hiện tạo roadmap/checklist từ goal tĩnh, nhưng người học chưa thể mô tả ý tưởng riêng, xem blueprint đầy đủ hoặc tạo source project. Cần biến luồng này thành một quy trình từ ý tưởng đến starter project có thể chạy và học theo.

## Mục tiêu học tập

Người học hiểu cách chuyển ý tưởng thành scope, user flow, domain model, screens, API contract, data flow, folder structure và tiêu chí nghiệm thu. Mỗi phần cần có giải thích “vì sao”, không chỉ xuất code.

## Tiến độ đã triển khai

Implementation checkpoint: `agent/artifacts/034-project-studio-implementation.md`.

- [x] Audit hiện trạng và quyết định kiến trúc: `agent/artifacts/032-project-studio-audit.md`.
- [x] Thiết kế Project Studio UX và schema Blueprint: `agent/artifacts/033-project-studio-design.md`.
- [x] Xây Blueprint v1 bằng Zod, deterministic builder và preview/export JSON.
- [x] Xây safe template renderer, path validation và ZIP export; 17 file starter trong MVP.
- [x] Thêm route `/studio` và sidebar navigation.
- [x] Thêm automated check cho schema, manifest, ZIP integrity và path traversal.
- [x] Nối milestone với file, lesson và verify instructions; ghi learner-reported evidence rõ nguồn.
- [x] Multi-project local persistence + Blueprint JSON import/export và reopen.
- [x] E2E desktop/mobile, accessibility và security edge-case tests.
- [x] Durable account/auth/project persistence với migration, ownership, quota, revisions và PostgreSQL integration tests.
- [x] Opt-in local-to-cloud Blueprint/session sync, conflict choice, retry/offline states và backup export/import.
- [x] Docs và artifacts 041–046; Task 8 sẽ tổng hợp acceptance report cuối Goal.

## Phạm vi MVP

1. Project Studio intake: tên, mô tả, loại ứng dụng qua goal, người dùng, chức năng chính, mức độ và ràng buộc.
2. Blueprint schema có version, validation và dữ liệu mẫu nhất quán.
3. Blueprint preview: scope, entities, screens, API, data flow, folder map, decisions, acceptance criteria.
4. Generator từ template allowlist, file preview, kiểm tra path/overwrite và export starter ZIP.
5. Execution guide liên kết file được tạo với milestone, lesson và verify instructions.
6. Local multi-project persistence, export/import và resume.

## Ngoài phạm vi MVP

- Không chạy arbitrary shell command do người dùng nhập.
- Không ghi vào repo ngoài vùng được chọn rõ ràng.
- Không tự gửi source code hoặc mô tả project lên dịch vụ AI bên ngoài.
- Account sync chỉ bật theo thao tác opt-in sau khi có durable identity, ownership authorization, validation và revision API.

## Điều kiện hoàn thành

Người học có thể nhập ý tưởng, tạo/chỉnh Blueprint, export starter ZIP, tiếp tục milestone, sao lưu/khôi phục local workspace và chủ động đồng bộ với account. Backend kiểm soát ownership/revision/quota; client không ghi đè khi conflict và giữ local data khi offline/logout. Các quality gates tương ứng được ghi tại artifacts 042–046; Task 8 vẫn cần full Goal acceptance report và staging rollout review.
