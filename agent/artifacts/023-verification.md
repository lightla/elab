# 023 — Kiểm chứng local

Ngày 2026-12-16. Không bật DB/Docker/AWS; không cài package; không push.

- `pnpm build`: web và API thành công; web prerender 77 trang, có `/workflows`.
- Sau sửa engine, `pnpm --filter web build` và `pnpm --filter web lint`: thành công.
- `pnpm --filter api test`: 55 test / 8 file thành công.
- `node scripts/check-workflow-simulator.mjs`: 8 kịch bản; determinism, snapshots không dùng chung tham chiếu, atomic marker/data/outbox trong model, consumer dedup, fencing, retry/cách ly, đầu vào không hợp lệ.
- `pnpm check:learning`: gộp content + engine check, thành công. Tài liệu backend chuyên sâu và hướng dẫn React đã kiểm tra liên kết local; code contract/pseudocode không được ghi nhận là đã compile/run.
- `node scripts/check-learning-content.mjs http://localhost:20491`: 52 bài, 8 chặng, 20 mục React guide, 25 nhóm lựa chọn và 58 route public; unknown lesson có not-found + noindex dù streamed status 200.
- Browser trên production build tạm port 20491: chọn đủ 8 cases, reset index khi đổi case, nút next disable ở bước cuối, previous/reset/next giữ snapshot đúng; đổi case dài sang case ngắn không lỗi. Console không có warn/error tại lần kiểm tra.

Kết quả browser:

| Case | Ghi sách | Giao thông báo / tác động |
|---|---:|---:|
| happy-path | 1 | 1 / 1 |
| duplicate-event | 1 | 1 / 1 |
| crash-after-write | 1 | 1 / 1 |
| lease-recovery | 1 | 0 / 0 (dừng trước dispatcher) |
| poison-message | 0 | 0 / 0; cách ly sau 3 attempt |
| permission-denied | 0 | 0 / 0; queue rỗng |
| stale-event | 2 (revision 1 rồi 2) | 2 / 2; revision cũ không ghi |
| outbox-recovery | 1 | 2 / 1 |

Đã kiểm tra bố cục desktop dùng token muted light; không thêm màu trắng tinh. Chưa kiểm tra responsive breakpoint hoặc cloud integration. Engine chỉ là chuyển state đồng bộ và clock giả, không chứng minh concurrency/durability/IAM/transaction DB. Poison cố tình retry lỗi validation để học quarantine; production cần phân loại và reject sớm. Snapshot history không phải rollback thật.
