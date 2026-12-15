# Task 013 — Tài khoản, nhân viên, quyền và cấu hình

Trạng thái: IN_PROGRESS

Plan: ../plans/003-complete-cafe-app.md

- Đăng nhập, đăng xuất bằng cookie HttpOnly; session hết hạn sau 8 giờ.
- Hash mật khẩu bằng scrypt, seed owner cho bản mock học tập.
- Owner quản lý tài khoản/role/khóa, giữ owner cuối cùng và thu hồi phiên khi đổi quyền.
- Backend guard mọi API: owner/manager quản lý menu/bàn, owner/manager/cashier thu tiền.
- Context frontend chỉ phục vụ hiển thị, API là nơi thực thi quyền.
- Đã thêm cấu hình quán và điều chỉnh menu/điều hướng theo quyền; API bảo vệ riêng các mutation.
- Test service và HTTP guard đạt: 21 test toàn API trước khi thêm test cấu hình.
- Build toàn workspace và lint web đã đạt sau phần tài khoản; đang kiểm tra lại sau tích hợp cấu hình.
- Còn lại: kiểm tra browser và mở rộng kiểm chứng quyền với các phân hệ mới. Chưa DONE.
