# Moka — Tổng quan dự án

## 1. Moka là gì?

**Moka là ứng dụng quản lý hoạt động cho quán cà phê.** Dự án tập trung vào những công việc thực tế của một quán: quản lý menu, nhân viên, bàn, order, thanh toán và từng bước mở rộng sang kho nguyên liệu, khách hàng, khuyến mãi, báo cáo.

Moka cũng là dự án thực hành full-stack được xây dựng từ đầu. Mục tiêu không chỉ là có một ứng dụng chạy được, mà quan trọng hơn là hiểu vì sao hệ thống được thiết kế như vậy và tự mình có thể phát triển, debug, review code.

## 2. Nguyên tắc quan trọng: làm từng phần, học đến đâu chắc đến đó

Moka **không phải dự án all-in-one cần hoàn thành thật nhanh**. Không chạy theo việc có thật nhiều chức năng, không dựng một hệ thống quá lớn ngay từ đầu và không để AI viết toàn bộ code thay mình.

Mỗi giai đoạn chỉ tập trung vào một phạm vi nhỏ:

1. Hiểu nghiệp vụ và mục tiêu của tính năng.
2. Phân tích dữ liệu, luồng xử lý và các trường hợp có thể xảy ra.
3. Xác định frontend, backend và database liên quan.
4. Tự triển khai từng phần với hướng dẫn và review.
5. Chạy thử, kiểm tra lỗi và sửa.
6. Giải thích lại được code và luồng hoạt động trước khi chuyển sang phần mới.

**Điều kiện để coi một phần đã hoàn thành:** không chỉ chạy được, mà còn hiểu được nó chạy như thế nào, dữ liệu đi đâu, vì sao viết như vậy và khi có yêu cầu thay đổi thì cần sửa ở đâu.

Tốc độ học và độ hiểu quan trọng hơn tốc độ sinh code.

## 3. Bối cảnh nghiệp vụ của quán cà phê

Moka mô phỏng hoạt động của một quán cà phê. Các tình huống nghiệp vụ điển hình:

- Chủ quán thiết lập thông tin quán và quản lý nhân viên.
- Quản lý tạo danh mục đồ uống, món ăn, giá bán và trạng thái kinh doanh.
- Nhân viên xem bàn, tạo order và cập nhật món khách gọi.
- Thu ngân kiểm tra order, tính tiền và ghi nhận thanh toán.
- Quản lý theo dõi doanh thu, tình hình bán hàng và hoạt động của quán.

Các vai trò dự kiến:

| Vai trò | Trách nhiệm |
|---|---|
| **Owner** | Chủ quán, quản lý cấu hình và hoạt động tổng thể. |
| **Manager** | Quản lý nhân viên, menu và hoạt động kinh doanh hằng ngày. |
| **Staff** | Nhân viên phục vụ, thao tác bàn và order theo quyền được cấp. |
| **Cashier** | Thu ngân, kiểm tra hóa đơn và xử lý thanh toán. |

Đây là vai trò nghiệp vụ dự kiến. Quyền cụ thể sẽ được xác định khi thiết kế chức năng phân quyền, không mặc định rằng chỉ cần ẩn nút trên giao diện là đã bảo vệ được chức năng.

## 4. Các phân hệ có thể phát triển

| Phân hệ | Phạm vi |
|---|---|
| Authentication | Đăng nhập, đăng xuất và phiên người dùng. |
| Cafe / Organization | Thông tin quán và cấu hình cơ bản. |
| Staff | Tài khoản và nhân viên. |
| Roles / Permissions | Vai trò và quyền thao tác. |
| Menu | Danh mục, đồ uống, món ăn, giá và trạng thái bán. |
| Tables | Bàn và trạng thái bàn. |
| Orders | Tạo order, thêm/xóa món, cập nhật trạng thái, tính tổng tiền. |
| Payments | Hóa đơn và thanh toán. |
| Inventory | Nguyên liệu, định lượng và tồn kho. |
| Suppliers | Nhà cung cấp. |
| Customers | Thông tin khách hàng. |
| Promotions | Khuyến mãi. |
| Reports | Báo cáo hoạt động và doanh thu. |

Danh sách này là **bản đồ định hướng**, không phải danh sách việc phải làm ngay. Chỉ mở phân hệ mới khi phần trước đã đủ vững và có lý do nghiệp vụ rõ ràng.

## 5. Cách chia giai đoạn — không làm tất cả cùng lúc

Các giai đoạn dưới đây là định hướng. Mỗi giai đoạn có thể được chia thành nhiều bài học và task nhỏ; không có yêu cầu phải hoàn thành nhanh.

### Giai đoạn 0 — Nền tảng và làm quen codebase
- Hiểu cấu trúc dự án frontend/backend.
- Làm quen TypeScript, React, Next.js, Node.js và NestJS theo nhu cầu.
- Hiểu HTTP, REST API và cách frontend giao tiếp backend.
- Khởi tạo ứng dụng tối thiểu, chạy được và hiểu từng file quan trọng.

### Giai đoạn 1 — Quản lý menu cơ bản
- Tạo danh mục đồ uống.
- Thêm, xem, sửa, xóa món.
- Quản lý giá và trạng thái đang bán/tạm ngừng bán.

Đây sẽ là một trong những nghiệp vụ đầu tiên để học trọn luồng từ giao diện → API → service → database.

### Giai đoạn 2 — Nhân viên và quyền cơ bản
- Quản lý tài khoản nhân viên.
- Đăng nhập.
- Phân biệt quyền của các vai trò.
- Bảo vệ API theo quyền.

### Giai đoạn 3 — Bàn và order
- Quản lý bàn.
- Tạo order cho bàn.
- Thêm hoặc bỏ món.
- Theo dõi trạng thái order.

### Giai đoạn 4 — Thanh toán
- Tính tổng tiền.
- Tạo hóa đơn.
- Ghi nhận thanh toán.
- Xử lý các tình huống lỗi và đảm bảo dữ liệu nhất quán.

### Giai đoạn 5 — Mở rộng khi đã có nền tảng
- Kho nguyên liệu và định lượng món.
- Nhà cung cấp.
- Khách hàng và khuyến mãi.
- Báo cáo.
- Realtime, nhiều chi nhánh và tối ưu hiệu năng khi thực sự cần.

## 6. Công nghệ dự kiến

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Frontend | Next.js, React, TypeScript | Giao diện và tương tác người dùng. |
| Backend | Node.js, NestJS, TypeScript | API và xử lý nghiệp vụ. |
| Database | PostgreSQL | Lưu trữ dữ liệu quan hệ. |
| ORM | Prisma | Truy vấn và quản lý schema database từ TypeScript. |

Không cài tất cả thư viện ngay từ đầu. Redis, queue, WebSocket, Docker, lưu trữ file và CI/CD sẽ được giới thiệu khi có bài toán cụ thể cần giải quyết.

## 7. Kiến trúc tổng quan dự kiến

Moka dùng mô hình frontend và backend tách biệt:

```text
Người dùng
   |
   v
Frontend (Next.js)
   |  HTTP / JSON
   v
Backend API (NestJS)
   |
   v
Service (nghiệp vụ)
   |
   v
Prisma (truy cập dữ liệu)
   |
   v
PostgreSQL
```

Ví dụ: quản lý tạo một món cà phê mới.

1. Người dùng nhập tên món, giá và danh mục trên giao diện.
2. Frontend gửi request đến API.
3. Controller của NestJS tiếp nhận request.
4. Service kiểm tra dữ liệu và quy tắc nghiệp vụ.
5. Prisma ghi dữ liệu vào PostgreSQL.
6. Backend trả kết quả về frontend.
7. Frontend cập nhật danh sách và hiển thị kết quả.

Khi học tính năng này, ta sẽ lần theo từng bước và xem code thực tế ở từng tầng, không chỉ ghi nhớ sơ đồ.

## 8. Nguyên tắc phát triển

- **Hiểu nghiệp vụ trước khi code:** làm rõ người dùng cần gì và quy tắc nào phải tuân thủ.
- **Chia nhỏ:** mỗi task có phạm vi rõ, có thể chạy thử và kiểm chứng.
- **Backend là nơi bảo vệ nghiệp vụ:** dữ liệu quan trọng và quyền truy cập phải được xác thực ở server.
- **Tách trách nhiệm:** component, controller, service và tầng truy cập dữ liệu có nhiệm vụ riêng.
- **Đảm bảo nhất quán dữ liệu:** xem xét transaction cho các thao tác liên quan nhiều bản ghi.
- **Không over-engineering:** không thêm pattern, thư viện hay hạ tầng chỉ vì thấy dự án khác dùng.
- **Review và giải thích:** mọi đoạn code quan trọng cần hiểu được lý do tồn tại và cách hoạt động.

## 9. Cách học trong quá trình làm Moka

Với mỗi tính năng, cần tập trả lời được:

- Người dùng bắt đầu thao tác ở đâu?
- Component hoặc API nào nhận thao tác?
- Dữ liệu đi qua những tầng nào?
- Quy tắc nghiệp vụ được xử lý ở đâu?
- Database lưu dữ liệu như thế nào?
- Validation và lỗi được xử lý ra sao?
- Nếu thay đổi yêu cầu, những file/module nào bị ảnh hưởng?

AI đóng vai trò người hướng dẫn và reviewer: giải thích, đặt câu hỏi, gợi ý hướng xử lý, chỉ ra lỗi và review phần code mình viết. Không biến quá trình học thành việc giao AI làm hết rồi chỉ chạy kết quả.

## 10. Phạm vi hiện tại

Hiện tại Moka mới ở bước chuẩn bị tài liệu và thống nhất định hướng. Chưa có chức năng nghiệp vụ nào được coi là đã triển khai.

**Việc tiếp theo:** thống nhất yêu cầu nhỏ đầu tiên, sau đó mới khởi tạo frontend/backend và bắt đầu code từng bước.
