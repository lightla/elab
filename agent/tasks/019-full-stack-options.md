# 019 — Bản đồ thư viện và lựa chọn full-stack

Trạng thái: DONE

## Mục tiêu

Học vai trò trước công cụ: chọn một giải pháp chính mỗi vai trò, hiểu các lựa chọn thay thế giống/khác ở đâu. Không cài mọi dependency của project công ty vào Lab.

## Phạm vi

- Kiểm kê toàn bộ dependency trực tiếp từ 8 manifest của 2 FE và 2 BE, gồm infra/console CLI; không hứa bao phủ dependency bắc cầu hoặc mọi package import chưa khai báo.
- Đường dẫn import có chọn mẫu, không chứng nhận runtime/deploy. Backend source evidence ở artifact 019.
- Trang `/stack`: các nhóm lựa chọn, khác biệt, tiêu chí, bài tập, roadmap từ local tới vận hành; `/libraries`: mục đích mọi dependency trực tiếp Lab.
- Không đọc env/secret/data dump; không chạy script hoặc thay repo tham khảo; không tạo tài nguyên/cloud cost.

## Nghiệm thu

- Mọi package snapshot có giải thích mục đích; phân biệt installed trong Lab và alternative chỉ để học.
- Lint/build, kiểm tra snapshot và HTTP route; ghi đúng giới hạn demo chưa triển khai.

## Kết quả kiểm tra

- Web lint/build thành công; `/stack` và `/libraries` được prerender.
- 159 package, 328 khai báo khớp chính xác với 8 manifest nguồn. Build render toàn bộ package purpose không thiếu mapping.
- HTML production có mọi tên package, các nhóm UI/SDK/data/cloud và cột mục đích trong bảng Lab.
- Browser production port tạm 20491: mở `/stack`, anchor UI, mở package Hey API và đọc mô tả; chuyển `/libraries`, mở manifest FE và xác nhận cột mục đích, hàng Base UI. Kiểm tra screenshot theme/spacing bảng.
- Không cài alternatives; không deploy hoặc chạy test/build/script trong repo tham khảo. Chưa thử tích hợp/runtime của các alternatives và dịch vụ cloud; chúng là nội dung so sánh/roadmap.
