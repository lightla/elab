# Artifacts

Artifact là tài liệu đầu ra hoặc tài liệu hỗ trợ một task. Nó giúp ta ghi lại quyết định, sơ đồ, dữ liệu mẫu và kết quả kiểm thử để không phải nhớ mọi thứ trong đầu.

## Nguyên tắc

- Mỗi artifact phải gắn với một task cụ thể.
- Viết đơn giản, giải thích thuật ngữ khi cần.
- Chỉ ghi quyết định đã thống nhất; điều chưa chốt phải ghi rõ là câu hỏi/mở.
- Không tạo tài liệu dài chỉ để có tài liệu.
- Khi code thay đổi làm quyết định cũ không còn đúng, cập nhật artifact liên quan.

## Artifact đầu tiên

[001 — Setup decisions](001-setup-decisions.md) ghi lại cấu trúc thư mục và các quyết định ban đầu cho việc khởi tạo Next.js, NestJS và pnpm.

[041 — Project Studio Acceptance](041-project-studio-acceptance-report.md) là acceptance report trước đó; ghi nhận quality gates đã chạy trong môi trường Node 22/pnpm, giới hạn MVP và roadmap ban đầu.

[042 — Generated Starters and Verification](042-generated-starters-and-verification.md) ghi lại clean-room matrix, Blueprint editor, learner verification evidence và giới hạn backend persistence.

[043 — Account-backed Project Persistence Design](043-account-backed-project-persistence-design.md) xác định model/API/security gates và lý do ban đầu chưa bật sync khi auth identity chưa bền vững.

[044 — Milestone Verification Provenance](044-milestone-verification-provenance.md) ghi nhận nguồn learner-reported, validation evidence, các kiểm tra đã chạy và giới hạn automated runner chưa tồn tại.

[045 — Account-backed Persistence Implementation](045-account-backed-persistence.md) ghi lại schema/migration, durable auth sessions, ownership-protected project API, quota/revision controls và kết quả kiểm thử PostgreSQL.

[046 — Local-to-cloud Project Sync](046-local-cloud-sync.md) ghi lại opt-in sync, account-scoped mappings, revision conflict resolution, offline/retry handling, backup import/export, E2E evidence và rollout limitations.

[047 — Project Studio Full Quality Gates & Acceptance](047-project-studio-full-acceptance.md) là acceptance report mới nhất: phân biệt kiểm tra chạy được trong runtime 2026-12-18 với các gate bị chặn bởi Node/pnpm/dependency environment, cập nhật tính năng thực chạy, giới hạn và roadmap P0–P2.
