# Project Studio

Route: `/studio`

Project Studio chuyển ý tưởng thành Blueprint có cấu trúc và starter ZIP. Blueprint và tiến độ được lưu local-first; người học có thể chủ động đồng bộ tới Moka account backend hoặc xuất backup. Không tự ghi file vào repository của người học.

## Luồng sử dụng

1. Nhập ý tưởng: tên, mô tả, người dùng mục tiêu, vấn đề và 1–8 chức năng cốt lõi.
2. Thêm ràng buộc tùy chọn và chọn mức kinh nghiệm.
3. Chọn một trong 5 learning goal; Moka đề xuất stack preset tương ứng và giải thích quyết định kiến trúc.
4. Tạo Blueprint v2; review scope MVP, user stories, typed domain model, screens/routes, API request/response/status codes, data flow, folder map, architecture trade-offs, milestone roadmap và acceptance criteria có cách verify. Có thể mở Blueprint editor để chỉnh problem, core features, must-have/later scope, vertical slice và stack; Moka validate schema trước khi lưu. Sau khi áp dụng, file manifest, execution guide và ZIP preview được sinh lại từ Blueprint đã sửa.
5. Xem execution guide và file manifest trước khi tải Blueprint JSON hoặc starter ZIP.
6. Giải nén vào một thư mục mới, đọc README và tự chạy lệnh; Moka không chạy shell thay người học.

Thiết kế UX chi tiết và các trạng thái/gap đã biết: `agent/artifacts/035-project-studio-ux-v2.md`. Lưu ý: stack khởi tạo là preset theo goal; người học có thể chỉnh danh sách stack trong Blueprint editor, nhưng generator chỉ dùng framework/template đã allowlist. Chưa có stack alternative catalog hoặc editor cho mọi trường Blueprint.

## Code

- `src/lib/project-blueprint.ts`: Zod schema v2, deterministic builder và parser migration v1 → v2.
- `src/lib/project-generator.ts`: sinh source theo Blueprint (domain type, màn hình, API service/controller), template allowlist, validation đường dẫn/dung lượng và ZIP writer.
- `src/lib/project-execution-guide.ts`: cung cấp execution details cho từng milestone: mục tiêu/lý do, hướng dẫn, thao tác, file liên quan, code diff minh họa, verify command, expected result, troubleshooting và next step.
- `src/lib/project-workspace-store.ts`: multi-project local store, import/export và resume Blueprint.
- `src/lib/project-session-store.ts`: versioned per-project session adapter, legacy migration và future account repository contract.
- `src/lib/learning-progress.ts`: tiếp tục lưu learning history chung; LessonCompletion ghi thêm completion vào project session khi được mở từ Guided Project.
- `src/components/lab/project-studio.tsx` và `src/components/lab/project-blueprint-editor.tsx`: form, editor có validate, preview, execution guide và export.
- `scripts/check-project-generator.mjs`: kiểm tra manifest, ZIP archive, deterministic output, NUL/control chars, path traversal, case-insensitive collision và identifier nguy hiểm.
- `scripts/check-generated-starters.mjs`: clean-room matrix cài dependency, strict TypeScript, Next production build, Nest build và HTTP smoke cho frontend-only/fullstack; chạy bằng `pnpm check:generated-starters`.
- `scripts/check-project-session.mjs` và `scripts/check-project-flow.mjs`: kiểm tra migration, multi-project, resume, luồng ý tưởng→Blueprint→ZIP→milestone/lesson và edge cases.
- `e2e/project-studio.spec.ts`: Playwright browser E2E chạy desktop Chromium và mobile viewport; test download ZIP, persistence sau reload, form validation, import lỗi/quá cỡ và quota failure.

## Blueprint schema và migration

Blueprint mới luôn export schema v2. Khi đọc local workspace hoặc import JSON, parser chấp nhận cả v1 legacy và v2 hiện tại; v1 được nâng cấp bằng deterministic defaults, giữ project identity/requirements/createdAt và bổ sung typed domain, route/API contract, decisions, criteria verification và milestones. Schema không nhận dạng hoặc JSON không hợp lệ sẽ bị từ chối an toàn. Chi tiết: `agent/artifacts/036-project-blueprint-v2.md`.

## Lưu workspace

Project Studio tự lưu tối đa 25 Blueprint trong localStorage trên trình duyệt hiện tại. Session v2 (`moka.project-sessions.v2`) lưu checklist, milestone completion, lesson completion, resume pointers và learner verification evidence theo projectId; Guided Project có thể chuyển qua lại giữa nhiều project và tiếp tục bài học gần nhất. Legacy guided/learning progress được migrate vào v2 khi đọc lần đầu; các key cũ được giữ lại để rollback. Blueprint JSON hỗ trợ export/import (tối đa 1 MB/file). Backup workspace JSON có version, export timestamp, toàn bộ Blueprint và session để chuyển thiết bị; import merge theo slug và không ghi đè project/session local đã tồn tại.

## Persistence adapter và migration

`localProjectSessionRepository` tiếp tục là bản local-first mặc định. `project-cloud-sync.ts` triển khai adapter đồng bộ opt-in với API account-backed ở Task 6; localStorage vẫn giữ nguyên dữ liệu và không bị xóa khi login/logout. Mỗi account có metadata sync riêng (remote IDs, revisions, baselines, retry/backoff và conflict queue). Sync tải/push Blueprint và session, nhận project từ thiết bị khác, dùng revision API để phát hiện stale writes và không tự ghi đè khi cả hai phía cùng thay đổi. Conflict yêu cầu người dùng chọn giữ bản thiết bị hoặc dùng bản cloud. Xem `agent/artifacts/045-account-backed-persistence.md` và `agent/artifacts/046-local-cloud-sync.md`.

## Browser E2E và accessibility checks

Cài dependencies workspace bằng pnpm, dùng Node `>=22.12.0`, cài Chromium cho Playwright bằng `pnpm --filter web exec playwright install chromium`, sau đó chạy `pnpm --filter web test:e2e`. Có thể đặt `CHROME_BIN` để dùng Chrome/Chromium hệ thống. Bộ E2E desktop + mobile bao gồm: idea→Blueprint→ZIP→milestone/checklist→lesson completion→reload/resume; editor validation; invalid form + keyboard labels; viewport hẹp; invalid/oversized Blueprint import; quota failure; backup export/import; offline state và unauthenticated sync guard. Report/trace/screenshot lỗi được lưu trong `apps/web/test-results/`.

## Clean-room verification và milestone evidence

`pnpm check:generated-starters` tạo frontend-only và fullstack trong thư mục tạm, chạy `pnpm install`, web `tsc --noEmit`, Next production build, Nest build (fullstack), sau đó start server và kiểm tra HTTP 200 cho frontend cùng GET/POST/list cho API. Đây là test source starter được sinh, không phải test mọi tổ hợp Blueprint.

Trong Guided Project, mỗi milestone có thể lưu kết quả `learner-passed` hoặc `learner-failed`, command (tối đa 500 ký tự), evidence (tối đa 1.000 ký tự), nguồn `learner-reported` và timestamp ISO. Bản ghi cũ không có source được migrate thành learner-reported; timestamp sai định dạng hoặc command quá dài bị loại khi parse. Khi báo lỗi, UI hướng dẫn đối chiếu expected output, xem troubleshooting/pitfalls và chạy lại command; lần ghi nhận mới thay thế kết quả trước. Đây chỉ là learner-reported evidence: Moka chưa thực thi command trong trình duyệt, chưa có automated milestone runner, và không tự gắn automated PASS. Automated status chỉ được hiển thị khi có executor đáng tin cậy thực sự chạy lệnh và lưu exit code/output; hiện chưa có luồng đó. Session cũ vẫn đọc được vì trường verification là optional khi normalize.

## Giới hạn MVP

- Sync chỉ chạy khi người dùng chủ động bấm và API xác thực được account; chưa có background sync. Retry có exponential backoff và thao tác thử lại thủ công, tự nhận biết online/offline. Conflict resolution ở cấp project/session là chọn toàn bộ bản local hoặc cloud, chưa có field-level merge.
- Xóa project ở local không xóa bản cloud; chủ ý giữ bản cloud để tránh xóa nhầm dữ liệu trên thiết bị khác. Chưa có thao tác xóa cloud riêng.
- Backup JSON không mã hóa; cần lưu ở nơi an toàn. Import giữ project local trùng slug và không ghi đè session hiện có. Chưa có backup encryption, retention/restore drill hoặc background sync.
- Blueprint sinh bằng rule/template, chưa phải AI phân tích yêu cầu; người học cần review và sửa trước khi dùng.
- Starter sinh Next.js frontend theo route/domain trong Blueprint; goal có API sinh NestJS controller/service và typed model theo entity/API resource. API sample dùng in-memory, chưa có database, DTO validation đầy đủ, authentication hoặc production hardening.
- Generator chỉ ghi ZIP từ template allowlist và manifest đã preview (tối đa 40 file, 500 KB); từ chối path traversal, absolute path, backslash, control/NUL chars, path quá dài, collision khác hoa/thường, API/web route không an toàn, entity/field identifier không hợp lệ và file trùng. Moka không ghi trực tiếp vào repo, không ghi đè file trên máy và không thực thi command.
- ZIP export là một bản độc lập; hãy giải nén vào thư mục project mới để tránh thao tác ghi đè do ứng dụng giải nén của hệ điều hành. Moka chưa tự mở hoặc đồng bộ với IDE/repository bên ngoài.
### Generator safety contract

Generated paths are portable and constrained to safe ASCII path segments. The generator rejects traversal, absolute/drive paths, backslashes, control/NUL bytes, Windows reserved device names, trailing dot/space, case-insensitive collisions, more than 40 files, paths over 240 characters, and aggregate content over 500 KB. Blueprint input is validated against the current Zod schema and restricted identifier/API/web-route contracts before files are produced. ZIP generation is an in-memory operation; it does not execute generated code or write to arbitrary filesystem locations. Run `pnpm check:learning` for the deterministic manifest, edge-case, ZIP-integrity and purity regression checks, and `pnpm check:generated-starters` for isolated install/build/runtime verification.

### Blueprint editor UX

The Blueprint editor is keyboard-operable (native button/textarea semantics, visible focus rings, associated labels, live validation and status announcements). It supports controlled edits to requirements, target users, constraints, MVP scope, vertical slice, domain entities, UI routes and stack. Validation runs against the complete Blueprint v2 schema as the draft changes; invalid drafts cannot be applied. The review panel lists changed groups, and Apply persists the validated Blueprint so the architecture view, generated file manifest, route-derived file paths, execution guide and ZIP all re-render from the same saved version. Drafts can be reverted before applying. Save/apply exposes pending, validation/error and success states; the saved-project list and empty-state copy remain visible outside the editor. Stack labels do not bypass the generator's template/dependency allowlist.
