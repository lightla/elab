# Đọc một màn hình Next.js

Khi mở một URL, hãy tìm file `page.tsx` tương ứng trong `src/app`. Từ file đó, đọc các component được import, CSS được dùng và các hàm gọi dữ liệu.

Ví dụ:

```text
/menu
└── src/app/menu/page.tsx
    ├── MenuList.tsx
    ├── MenuForm.tsx
    └── page.module.css
```

Frontend không tự lưu dữ liệu nghiệp vụ lâu dài. Khi có menu, nhân viên hoặc order thật, frontend sẽ gửi request tới API NestJS và hiển thị kết quả trả về.
