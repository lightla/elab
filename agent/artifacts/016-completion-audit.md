# Lab — Nghiệm thu 2026-12-15

Phạm vi cuối cùng theo yêu cầu người dùng: đổi Moka thành Learning Lab, gom cafe vào sample, dùng thư viện thực tế, giải thích mục đích và có comment/ⓘ/code example từng phần. Plan cafe 003 đã bị thay thế bởi Plan 004, không còn yêu cầu xây thêm kho hoặc khuyến mãi.

| Yêu cầu | Bằng chứng đã kiểm tra |
|---|---|
| Lab public, branding | package root `lab`, header/title/icon Lab; browser mở home không cần auth |
| Cafe riêng | `apps/web/src/app/sample`, `components/sample`, `apps/api/src/sample`; browser đăng nhập rồi mở menu hiện đúng dữ liệu |
| 12 bài hoàn chỉnh | lessons.ts, LessonDemo và lesson-examples.ts; 12 route trả 200; build xuất toàn bộ route |
| Comment và ⓘ tái sử dụng | LearningInfo, CodeExample; mô tả hook tại component và các đoạn code rút gọn từng bài |
| Form thư viện thật | FormsDemo/NotesDemo/AuthBoundary dùng RHF + resolver + Zod; browser form rỗng hiện lỗi và focus, form đúng hiện preview |
| Props, reducer, effect | Browser đổi bước 3 tăng/giảm cho kết quả 3, timer chạy/dừng/unmount; source có clearInterval cleanup |
| Layout và params | Browser alpha → beta giữ bộ đếm layout =1; params.id đổi đúng |
| CRUD và query | Browser tạo/sửa/check ghi chú qua API; HTTP 503 có thông báo và nút khôi phục; Query nhận signal, invalidate sau mutation |
| Nest DI/validation | notes module inject token repository, service runtime validation; browser gọi architecture trả trace; test HTTP/service bao phủ request sai và 404 |
| Swagger/type generation | pnpm api:generate thành công, schema và d.ts được tạo; NotesDemo dùng NoteDto generated |
| Auth owner/owner | Browser login/logout/relogin bằng form RHF, API owner trả 200; HTTP tests bảo vệ 401/403, origin và thu hồi phiên |
| Thư viện và repo tham khảo | `/libraries`, docs/libraries.md mỗi app và artifact 017; khảo sát read-only, không copy config/nghiệp vụ |
| Bài bổ sung | Feature notes adapter/model/queryOptions dùng thật; browser URL page=2, filter Form giữ sau reload; Sonner hiển thị Promise success |
| Theme/responsive | Token xám xanh, không có text-white/bg-white trong component; Sonner override cả normal background; browser form ở width390 không tràn ngang (pageWidth375), viewport đã reset |
| Không bắt buộc DB | AppModule không import PrismaModule; schema export và test chạy không cần DB; cấu hình Docker/volume cũ giữ nguyên |

## Các lệnh đã đạt ở trạng thái cuối

- `pnpm api:generate`: xuất hợp đồng và generate thành công.
- `pnpm build`: cả Nest và Next thành công, TypeScript và static generation đạt.
- `pnpm --filter web lint`: đạt.
- `pnpm --filter api test`: 8 file, 55 test đạt (31 test Lab và 24 test nền/sample/auth/settings).
- HTTP smoke: home, 12 bài, libraries, sample và 6 route con sample đều 200; `/lab/notes`, `/lab/architecture`, `/docs-json` đều 200.

Giới hạn công khai trong app và README: đây là môi trường học local, notes/sample/session lưu in-memory và reset khi API restart. Toast demo giả lập Promise, trace kiến trúc là dữ liệu minh họa tĩnh. Snippet rút gọn để học, file nguồn là bản chạy đầy đủ. Prisma/cloud/payment không được tuyên bố đã tích hợp khi chưa dùng. Thư mục checkout và định danh storage PostgreSQL cũ được giữ để tránh thay đổi dữ liệu.
