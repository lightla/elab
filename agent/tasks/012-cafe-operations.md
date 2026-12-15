# Task 012 — Bàn, order, thanh toán và danh mục

Trạng thái: IN_PROGRESS

Plan: ../plans/003-complete-cafe-app.md

## Nghiệm thu

- Quản lý bàn, mở một order duy nhất cho bàn đang trống.
- Chọn món đang bán, đổi số lượng, tổng tiền do API tính.
- Trạng thái open → preparing → served; hủy hoặc thanh toán giải phóng bàn.
- Hóa đơn lưu snapshot tên/giá; không cho thanh toán lặp.
- Danh mục có CRUD và liên kết menu.
- Mỗi vùng có giải thích ⓘ, backend test nghiệp vụ và frontend build/lint.

## Tiến độ đã kiểm chứng

- API và UI cho bàn, order, pha chế, thanh toán, danh sách hóa đơn đã triển khai.
- Snapshot giá, chặn order trùng bàn, chặn sửa sau pha chế, chống thu hai lần.
- 6 test nghiệp vụ mới đạt; tổng 14 test API đạt. Build cả hai app và lint web đạt.
- Kiểm tra trình duyệt: mở Bàn 01, sang order, thêm cà phê sữa, tổng 30.000 đ đúng.
- Bổ sung điều hướng trên màn hình nhỏ thay vì ẩn hoàn toàn sidebar.
- Còn lại: danh mục, generate hợp đồng và kiểm tra browser đầy đủ sau tích hợp auth.
