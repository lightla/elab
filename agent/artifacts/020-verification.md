# 020/021 — Kết quả nghiệm thu 16/12/2026

## Tự động

- `pnpm --filter web lint`: PASS.
- `pnpm --filter api test`: PASS 8 file / 55 test.
- `node scripts/check-learning-content.mjs http://localhost:20491`: PASS 57 public route HTTP 200. Unknown lesson có not-found + noindex. Lần đầu response streamed trả 200, lần sau 404; test đã được sửa theo contract streaming của Next thay vì giả định header luôn 404.
- `git diff --check`: PASS. Không có pure-white class/hex trong các component/demo mới được quét.

## Browser production, không dùng server dev của người dùng

Chạy Next production tạm port 20491, không thay port app 20481/20482. Đã kiểm tra:

- Action state: pending, tên hợp lệ, lỗi local.
- Optimistic: base 0/visible 1 lúc chờ; thành công base 1; lần lỗi visible 2 tạm rồi rollback về base 1.
- Form status: submit child đọc pending và kết quả.
- ID: hai instance khác ID, label thứ hai focus đúng input; imperative handle reset + focus.
- External store: hai subscriber cùng từ 0 lên 1.
- Layout effect: output đo 58 → 98 px khi thay nội dung, không busy-loop.
- Effect Event: nhãn mới được timer đọc; stop unmount status/timer.
- Transition: input tiếp tục đổi B trong lúc Action giữ snapshot A; pending → kết quả A.
- Snapshot: capture 0 rồi tăng; timeout vẫn báo snapshot 0.
- Suspense/use: pending → success; rejection → boundary; reload reset thành success.
- Portal: native modal, Escape đóng và focus quay lại nút mở.
- Dependency: gửi tin React, đổi phòng rồi gửi Next; lịch sử mỗi tin một lần, không duplicate listener quan sát được.
- Memo: filter và chọn Next đúng; không suy giảm render hoặc benchmark chỉ từ UI.
- Deferred: Next filter 60/180 hàng; không cam kết quan sát stale trên mọi máy.
- Activity: hai counter lên 1; ẩn một khoảng thời gian; Activity giữ 1 và tick không chạy ngầm, Conditional remount về 0.
- Server/client: lọc props server còn 1 mục; hydration hiển thị browser-ready, thời gian chỉ đọc bằng handler.
- Frontend security: javascript URL bị chặn, HTTPS parse hợp lệ, payload chỉ là text. Pure helper tests có URL credential/data/relative/invalid.
- Semantic HTML: submit tên local; a11y: form rỗng focus trường invalid, Enter gửi tên hợp lệ.
- Closure: giá trị hiện tại 1 nhưng closure chụp trước trả 0; immutability giữ snapshot cũ false khi dữ liệu mới true.
- Event loop: sync start/end → microtask → task, không suy browser paint từ log.
- Storage: chỉ ghi key demo với nội dung QA không nhạy cảm, reload và tải lại đúng; không đọc/xóa storage ngoài scope. Không gọi clear().
- CSS: content-box tính 228px; responsive container desktop width 760 cho 2 cột 374px, viewport 390 container 251 cho 1 cột; không overflow trang. React guide cũng không overflow ở 390. Viewport override đã reset.

Một số browser thao tác đầu bị tool timeout/selector không hỗ trợ level; đọc DOM rồi chọn lại đúng semantic locator. Không sửa app để che lỗi tooling. Console error của demo intentional Suspense failure là tình huống được boundary xử lý, không coi là lỗi runtime bất ngờ.

## Giới hạn
