# Guided Project / Build with Moka

Trang: `/build?goal=<learning-goal-id>`  
Nguồn roadmap: `src/lib/project-paths.ts`  
Lưu tiến độ: `src/lib/project-progress.ts`

## Trải nghiệm

1. Người học chọn mục tiêu ở Dashboard.
2. Đặt tên project và tạo roadmap.
3. Moka chia roadmap thành milestone tuần tự.
4. Mỗi milestone hiển thị đầu ra, lý do, kiến thức cần dùng, checklist, cách tự kiểm tra và lỗi thường gặp.
5. Người học đánh dấu từng việc trong checklist; chỉ khi hoàn tất checklist mới có thể hoàn thành milestone.
6. Milestone kế tiếp trở thành bước hiện tại. Dashboard/lesson links giúp quay lại đúng kiến thức liên quan.

## Project templates

- Web app quản lý dữ liệu full-stack
- Ứng dụng frontend responsive
- API backend có cấu trúc
- Ứng dụng có đăng nhập và phân quyền
- Workflow bất đồng bộ đáng tin cậy

## Lưu tiến độ

Project hiện tại lưu ở localStorage trên trình duyệt này, độc lập với lesson progress. Chỉ một project active được lưu; tạo project khác sẽ thay thế tiến độ project trước. Không đồng bộ account hoặc thiết bị.

## Phạm vi và giới hạn

Build with Moka là người hướng dẫn theo từng bước, không tự động sinh hoặc chỉnh sửa code trong repository của người học. Người học tự thao tác trong editor; Moka cung cấp thứ tự công việc, kiến thức liên quan và cách kiểm chứng. Các hướng dẫn về database/cloud chỉ được thêm khi template cụ thể cần và phải nêu rõ môi trường thực tế.
