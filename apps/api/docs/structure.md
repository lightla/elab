# Đọc một request NestJS

Khi frontend gọi `GET /`, NestJS tìm method có decorator `@Get()` trong `app.controller.ts`, sau đó method gọi `appService.getHello()` và trả kết quả về.

Khi tạo module nghiệp vụ, cấu trúc thường có dạng:

```text
src/menu/
├── menu.module.ts       # Ghép controller và service của menu
├── menu.controller.ts   # Các endpoint HTTP của menu
├── menu.service.ts      # Quy tắc nghiệp vụ menu
└── dto/                 # Kiểu dữ liệu đầu vào nếu cần
```

Đây là cách chia theo nghiệp vụ. Khi project lớn lên, mỗi module vẫn có thể đọc và kiểm tra tương đối độc lập.
