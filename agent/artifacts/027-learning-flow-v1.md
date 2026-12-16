# 027 — Lesson Flow v1

Ngày cập nhật: 2026-12-16

## Thay đổi

- Chuẩn hóa `/learn/[slug]` theo flow: mục tiêu/kết quả cần hiểu → prerequisite → demo → giải thích → code examples (đóng mặc định) → thực hành → tự kiểm tra → trợ giúp khi bị kẹt → đánh dấu hoàn thành → bài trước/tiếp.
- Bổ sung nhãn vùng kiến thức và số thứ tự bài từ Learning Map.
- Prerequisite hiển thị thành liên kết bài học; không khóa bài nếu người học muốn mở trực tiếp.
- Code examples và giải thích dài dùng native `details/summary`, không thêm state chỉ để ẩn/hiện nội dung.
- Thêm `LessonCompletion` để đánh dấu/bỏ đánh dấu bài đã hoàn thành.
- Dashboard lắng nghe thay đổi local progress và tự tính bài tiếp theo trong goal đang chọn.
- Progress lưu localStorage theo key có version; trạng thái hoàn thành dùng chung giữa các goal. UI ghi rõ dữ liệu không sync account/thiết bị.
- Bổ sung script `check-learning-progress.mjs` và đưa vào `pnpm check:learning`.

## Kiểm chứng

- ESLint các file thay đổi: PASS.
- TypeScript `tsc --noEmit`: PASS.
- `node scripts/check-learning-content.mjs`: PASS (52 bài/8 chặng).
- `node scripts/check-learning-map.mjs`: PASS (52/52 bài, 7 vùng, 5 goal, không thiếu slug/chu trình prerequisite).
- `node scripts/check-learning-progress.mjs`: PASS (chọn goal, lưu tiến độ, đánh dấu/mở lại bài).
- `node scripts/check-workflow-simulator.mjs`: PASS.
- `git diff --check`: PASS.
- Production build/browser chưa thể xác nhận trong môi trường này: repository yêu cầu Node 22.22.2 (root engines >=22.12.0), runtime đang là Node 20.11.0; pnpm cũng không có trong PATH. Gọi Next trực tiếp với Turbopack và webpack đều gặp lỗi Tailwind `magic-string` ESM/CJS trong môi trường Node sai version. Không thay dependency để né lỗi môi trường.

## Giới hạn đã biết

- Progress là local-only, không đồng bộ account hoặc thiết bị.
- Bài học hiện dùng description/check/exercise hiện có; phần trợ giúp khi bị kẹt là hướng dẫn debug chung. Có thể bổ sung pitfall riêng theo từng bài khi biên tập nội dung.
