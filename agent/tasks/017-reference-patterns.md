# Task 017 — Học pattern từ repo tham khảo

Trạng thái: DONE

Yêu cầu: đọc `jcci_lobo_v2_survey_web`, đối chiếu `jcci_lobo_v2_web`, chỉ đọc reference, tập trung mục đích thư viện thay vì version. Không sao chép dữ liệu/config/logic nghiệp vụ công ty.

Đã tích hợp vào Lab:

- Feature-first: notes API adapter, model mapper và queryOptions; NotesDemo dùng queryOptions thật.
- nuqs: bài URL state với tìm kiếm, phân trang, reload, history.
- Sonner: bài toast thông tin/promise success/error, theme token không trắng tinh.
- Code example và giải thích tại từng bài.

Không cài mù AWS Amplify/AppSync/Apollo/Stripe/package nghiệp vụ riêng: tài liệu giải thích mục đích, Lab hiện chưa có bài toán cloud/payment thật cần chúng.

Report có bằng chứng ở `agent/artifacts/017-reference-architecture.md`. Build/lint web đạt; browser xác nhận phân trang đổi URL, filter giữ sau reload và Sonner hiển thị thành công theo Promise. Chỉ đọc hai repo tham khảo, không sửa chúng.
