# Plan 003 — Hoàn thiện Moka và hướng dẫn trong ứng dụng

Trạng thái: SUPERSEDED — thay bằng Plan 004 theo yêu cầu chuyển app sang Lab. Không tiếp tục mở rộng nghiệp vụ cafe; code hiện có được gom vào sample.

Theo yêu cầu mới: triển khai liên tục, không chờ duyệt từng bài. Ưu tiên backend in-memory như đã thống nhất; dữ liệu reset khi API restart phải được thông báo rõ. PostgreSQL giữ sẵn cho adapter lưu trữ sau này.

## Phạm vi nghiệm thu

- Dashboard có số liệu từ hoạt động thực tế của app.
- Menu, danh mục: tìm kiếm, tạo, sửa, xóa, trạng thái bán và kiểm tra dữ liệu.
- Nhân viên, tài khoản, đăng nhập/đăng xuất, quyền bảo vệ ở API.
- Bàn, order: thêm món, đổi số lượng, chuyển trạng thái, không trùng order bàn.
- Thanh toán: tổng tiền do server tính, hóa đơn, chống thanh toán lặp, giải phóng bàn.
- Cấu hình quán, báo cáo hoạt động.
- Phần mở rộng đã nêu trong overview: kho, nhà cung cấp, khách hàng, khuyến mãi.
- API Swagger và type frontend generate từ hợp đồng.
- Mỗi phân hệ có component ⓘ giải thích cách hoạt động, file nguồn và lý do chọn hook; comment tại logic quan trọng.
- Giao diện responsive, light xám xanh, không trắng tinh; trạng thái loading/lỗi/rỗng và thao tác bàn phím.
- Kiểm chứng build, nghiệp vụ API, luồng trên trình duyệt và cập nhật tài liệu/task.

## Task

- [ ] 011 — Thành phần hướng dẫn dùng chung và menu full-stack.
- [ ] 012 — Danh mục, bàn, order và thanh toán.
- [ ] 013 — Tài khoản, nhân viên, quyền và cấu hình quán.
- [ ] 014 — Kho, nhà cung cấp, khách hàng và khuyến mãi.
- [ ] 015 — Dashboard, báo cáo và kiểm chứng toàn luồng.
