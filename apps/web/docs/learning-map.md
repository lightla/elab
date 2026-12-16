# Learning Map — Bản đồ kiến thức theo mục tiêu thực hành

Trạng thái: Thiết kế v1 cho Learning Workspace. Nguồn dữ liệu runtime: `apps/web/src/lib/learning-map.ts`.

## Cách dùng bản đồ

Không xem 52 bài là một khóa học bắt buộc phải hoàn thành từ đầu tới cuối. Chọn một mục tiêu trước; Moka chỉ đưa ra các bài cốt lõi cần cho mục tiêu đó. Bài nâng cao và tài liệu tham khảo chỉ mở khi bước thực hành cần tới.

## Các vùng kiến thức

| Vùng | Học để làm được gì | Vai trò |
|---|---|---|
| Nền tảng web | Hiểu cấu trúc app, trình duyệt, HTML/CSS, JS/TS và server/client | Nền móng |
| Xây giao diện React | Tạo component, tương tác, state, danh sách và routing | Cốt lõi frontend |
| Render & bất đồng bộ | Hiểu effect, async, render và API nâng cao | Đào sâu khi cần |
| Form & UX | Validation, URL state, thông báo, accessibility | Cốt lõi sản phẩm |
| API & backend | HTTP, NestJS, OpenAPI, testing và boundary | Cốt lõi full-stack |
| Dữ liệu & bảo mật | Storage, session, auth và frontend security | Theo mục tiêu |
| Kiểm thử & độ tin cậy | Kiểm chứng hành vi và xử lý lỗi | Cốt lõi chất lượng |

## Chọn mục tiêu thay vì chọn bài

| Mục tiêu | Bài cốt lõi | Đầu ra |
|---|---|---|
| Web app quản lý dữ liệu | structure → TypeScript → components/events/state → forms → API/HTTP → NestJS/OpenAPI → testing | CRUD xuyên suốt frontend/API |
| Frontend app | structure → HTML/CSS/responsive/accessibility → components/events/state/lists → forms → testing | Giao diện responsive, có tương tác |
| Backend API | structure → TypeScript → API/HTTP → NestJS → OpenAPI → testing | API có contract và validation |
| Đăng nhập & phân quyền | structure → server/client → API/NestJS → auth → frontend security → forms/testing | Luồng session và quyền rõ ràng |
| Workflow đáng tin cậy | structure → async/effects → API/HTTP → NestJS → architecture/testing | Hiểu trạng thái, failure cases và kiểm chứng |

Danh sách chính xác, lesson slugs và phần optional được khai báo trong `learningGoals` ở file runtime.

## Quy tắc prerequisite

- Prerequisite là kiến thức tối thiểu để hiểu bài, không phải danh sách tất cả kiến thức liên quan.
- Bài có thể được mở trực tiếp; nếu thiếu nền tảng, Moka gợi ý bài prerequisite thay vì chặn cứng.
- Bài nâng cao không nằm trong lộ trình mặc định trừ khi goal/milestone cần đến.
- Không tạo prerequisite chỉ vì hai bài cùng chủ đề.
- Dependency graph phải không có slug thiếu và không có chu trình.

## Quy tắc chọn lộ trình

1. Hỏi người học muốn tạo loại sản phẩm/giải quyết vấn đề gì.
2. Chọn một learning goal gần nhất.
3. Lấy recommended lessons theo thứ tự, chỉ thêm optional lessons khi có nhu cầu.
4. Tách thành milestone có đầu ra nhìn thấy được.
5. Ở mỗi milestone, chỉ mở kiến thức gắn trực tiếp với bước đó.
6. Cho phép quay lại Knowledge Map và tra cứu bất kỳ lúc nào.

## Phân tầng nội dung

- **Cần ngay:** prerequisite và bài nằm trong recommended path.
- **Khi gặp vấn đề:** optional lesson liên quan trực tiếp đến milestone.
- **Đào sâu:** render/concurrency/hooks nâng cao, Stack/Libraries, React Guide và Workflow Lab.
- **Tham khảo:** tài liệu API, architecture notes và code map.

## Quyết định kỹ thuật

- Dùng metadata TypeScript tĩnh, type-safe, tái sử dụng được từ Home, lesson page và Guided Project.
- Không sao chép 52 lesson content; lesson catalog vẫn là nguồn nội dung chính.
- Progress chưa được giả định là đã có persistence. Bước dashboard sẽ xác định rõ local progress và resume semantics trước khi hiển thị lời hứa lưu đồng bộ.
- Các bài ví dụ tiếp tục dùng domain trung tính, không sao chép business/source/config riêng.
