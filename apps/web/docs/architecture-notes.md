# Ghi chú thiết kế full-stack

- Form draft, URL, server cache và UI store có vòng đời khác nhau. Không đồng bộ nhiều bản cùng dữ liệu bằng effect.
- Upload gồm chọn file, xin quyền, gửi byte và confirm metadata. Mỗi bước có thể lỗi độc lập; không log URL ký.
- Accepted khác confirmed. UI timeout chưa chắc backend thất bại; tra job ID và xử lý retry bằng operation identity.
- Queue giữ công việc, pub/sub phân phối, handler xử lý. Chọn topology theo nhu cầu, không bắt mọi request đi qua nhiều service.
- Logging, tracing và error tracking có vai trò khác nhau. Redact dữ liệu, gắn correlation ID, kiểm tra cấu hình thực tế.
- Secret CMS và quyền preview kiểm tra phía server. Kiểm tra token không mặc định tương đương xác minh chữ ký payload.
- Unit test có mock chỉ chứng minh phần được giữ thật trong test. Thêm repository/API/browser integration theo rủi ro.

Xem `/stack` để chọn công cụ, `/workflows` để thử lỗi và `/learn/architecture` để học feature-first, adapter, mapper.
