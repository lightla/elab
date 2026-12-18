# 035 — Project Studio UX Design v2

Ngày: 2026-12-17

## Mục tiêu trải nghiệm

Giúp người học đi từ ý tưởng còn mơ hồ đến một kế hoạch có thể kiểm tra trước khi tải starter project. Project Studio không được tạo cảm giác “AI đã hiểu hết và quyết định thay bạn”; mọi gợi ý phải có lý do, giới hạn và khả năng quay lại chỉnh sửa.

## Luồng UX đề xuất

### Bước 1 — Mô tả ý tưởng

Thu thập tối thiểu:
- Tên và mô tả ngắn.
- Vấn đề cần giải quyết.
- Ai là người dùng chính.
- 1–8 chức năng cốt lõi.
- Ràng buộc tùy chọn: thời gian, chi phí, local/cloud, nền tảng, mức độ phức tạp.

UX:
- Một câu hỏi chính mỗi nhóm; ví dụ cụ thể ngay trong placeholder.
- Người mới có thể bỏ qua ràng buộc nâng cao.
- Hiển thị progress step và nút tiếp tục; giữ input khi quay lại.
- Không yêu cầu secrets, credentials, dữ liệu khách hàng hoặc source code riêng tư.

### Bước 2 — Làm rõ phạm vi

Tóm tắt lại problem, target users và feature list thành scope MVP:
- Phân biệt must-have và later.
- Đưa ra một vertical slice nhỏ nhất có thể demo.
- Cảnh báo scope quá rộng và đề xuất cắt bớt; người học tự xác nhận.
- Cho phép sửa trực tiếp câu trả lời, không tự ý xóa feature.

MVP hiện tại chưa có AI clarification. Giai đoạn này dùng rule-based prompts và xác nhận thủ công; chỉ thêm AI khi có thiết kế privacy, consent và data handling riêng.

### Bước 3 — Chọn learning goal và stack

Goal là lựa chọn chính; stack preset phụ thuộc goal và trình độ:
- Full-stack CRUD → Next.js + TypeScript + NestJS; PostgreSQL là bước mở rộng, không bắt buộc ở starter.
- Frontend → Next.js + React + TypeScript.
- Backend API → NestJS + TypeScript + REST/OpenAPI.
- Secure app → Next.js + NestJS; session/authorization chỉ ở mức minh họa an toàn, không tuyên bố production-ready.
- Reliable workflow → NestJS + TypeScript + state machine thuần + Vitest.

UX:
- Mặc định chọn “Đề xuất cho mục tiêu này”, giải thích vì sao.
- Có lựa chọn “Tối giản cho người mới” nếu goal hỗ trợ.
- Có thể xem stack alternatives và trade-off; không cho phép phối stack tùy ý ở MVP.
- Ghi stack đã chọn vào Blueprint, không âm thầm đổi sau khi tạo.
- Phân biệt required, optional và future extension.

### Bước 4 — Review Blueprint

Trình bày theo thứ tự dễ hiểu:
1. Scope và user journey / vertical slice.
2. Domain entities và lý do chọn field.
3. Screens/routes.
4. API contract (nếu có).
5. Data flow.
6. Folder map.
7. Architecture decisions và trade-offs.
8. Acceptance criteria có thể kiểm chứng.
9. Milestone roadmap, prerequisite, lesson links và verify instructions.

Mỗi quyết định có “Vì sao chọn?” và “Khi nào cần đổi?”. Nội dung nâng cao nằm trong disclosure/details để người mới không bị quá tải.

Người học có thể quay lại sửa input/goal/stack và regenerate preview. Không sửa trực tiếp file nguồn trong bước review; mọi thay đổi phải đi qua Blueprint version có validation.

### Bước 5 — Preview và tạo project

- Hiển thị số lượng file, đường dẫn và mô tả ngắn mỗi nhóm file.
- Nêu rõ generator tạo từ template cố định, không đọc repo hiện tại, không chạy command, không ghi file vào máy.
- Hai hành động riêng: tải Blueprint JSON và tải starter ZIP.
- Link sang Guided Project truyền goal, project name và blueprint/project identifier khi progress adapter sẵn sàng.
- Sau export, hướng dẫn giải nén vào thư mục mới, đọc README, cài dependency và chạy verify thủ công.

## Information architecture và trạng thái

| Khu vực | Trạng thái cần có | Hành vi |
|---|---|---|
| Project Library | empty / populated / storage full | Tạo mới, mở, xóa, import; báo local-only |
| Idea intake | editing / invalid / valid | Inline errors, preserve input |
| Scope clarification | suggested / accepted / edited | Không tự ghi đè câu trả lời |
| Goal & stack | recommended / alternative / unsupported | Hiển thị trade-off và optional components |
| Blueprint preview | generating / ready / invalid | MVP deterministic; không giả lập loading AI |
| File preview | ready / unsafe / unsupported | Chặn path không an toàn; chỉ export allowlist |
| Export | downloading / success / failure | Báo lỗi tải và cho thử lại |
| Resume | restored / missing / incompatible version | Parse schema version, hướng dẫn import backup |

## Accessibility và responsive

- Label gắn với từng input; không chỉ dùng placeholder.
- Error summary có `role=alert`, focus được khi submit lỗi; lỗi field gắn `aria-describedby`.
- Success/import/export status dùng `role=status` hoặc live region phù hợp.
- Step navigation dùng button có trạng thái current rõ ràng; keyboard-only được.
- Disclosure có summary dễ hiểu; không giấu thông tin quan trọng về an toàn/local-only.
- Ở mobile: một cột, CTA full-width, không yêu cầu hover, file path wrap được, không horizontal overflow.
- Dùng design tokens hiện có; tránh pure white và không mã hóa trạng thái chỉ bằng màu.

## Quyết định MVP và phần để sau

### MVP
- One-page progressive sections (implementation hiện tại), giữ input khi regenerate.
- Rule-based scope prompts, 5 goal presets, stack gợi ý theo goal.
- Blueprint v1 deterministic, preview đầy đủ, file manifest, JSON/ZIP export.
- Local-only multi-project library, import/export.
- Không login, không upload, không AI, không arbitrary shell, không direct filesystem writes.

### Next iteration
- Stack preset có thể chọn rõ ràng trong phạm vi allowlist.
- Scope clarification tương tác must-have/later.
- Blueprint revision history và per-section edit.
- Project-level milestone progress/resume hợp nhất với Library.
- Browser E2E, mobile/accessibility audit trên runtime hỗ trợ.

## Mapping hiện trạng và gap

Đã có:
- Idea intake gồm tên, mô tả, problem, users, features, constraints, level.
- 5 goal lựa chọn.
- Stack recommendation theo goal và giải thích architecture decisions.
- Blueprint preview, file manifest, execution guide, JSON/ZIP.
- Local project library, import/export và empty state.

Gap đã ghi nhận:
- Stack hiện là recommendation tự động theo goal, chưa có lựa chọn alternative rõ ràng.
- Scope chưa có bước xác nhận must-have/later hoặc vertical slice.
- Chưa có per-section editing/version history.
- Chưa có browser E2E và responsive/accessibility audit trực tiếp trên route.

Các gap trên được chuyển thành tiêu chí cho Blueprint/Generator và execution workflow; không tuyên bố UX đã hỗ trợ khi chưa triển khai.

## Acceptance criteria của thiết kế

1. Người mới hoàn tất intake mà không cần biết trước thuật ngữ architecture.
2. Mỗi input có ví dụ và validation có thể hiểu.
3. Goal và stack recommendation nêu rõ lý do, required/optional và trade-off.
4. Người học review được scope, entities, screens, API, data flow, folder map, decisions, criteria và milestone trước export.
5. Có thể quay lại chỉnh input và tạo lại preview mà không mất dữ liệu đã nhập.
6. Export là hành động tách biệt, có file preview và giới hạn an toàn được giải thích.
7. Empty/error/success/storage-full/version-incompatible states được thiết kế.
8. Keyboard navigation, semantic labels, live status và mobile single-column được quy định.
