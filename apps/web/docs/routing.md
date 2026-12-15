# Routing theo nghiệp vụ cafe

Next.js App Router tạo URL trực tiếp từ thư mục `src/app/`. Mỗi thư mục nghiệp vụ là một route area; mỗi `page.tsx` là một URL.

## Vì sao không thấy import `MenuPage`?

`page.tsx` là file đặc biệt của Next.js. Next.js tự động tìm `default export` trong file này và dùng nó để render route. Vì vậy `MenuPage` không cần được import từ `layout.tsx`, router hay file nào khác.

```tsx
// src/app/menu/page.tsx
export default function MenuPage() {
  return <h1>Menu</h1>;
}
```

Vì file nằm ở `src/app/menu/page.tsx`, Next.js tự nối component này với URL `/menu`:

```text
URL /menu
  → Next.js tìm src/app/menu/page.tsx
  → lấy default export MenuPage
  → render MenuPage
```

Đây là quy ước của App Router. Các file component bình thường không tự trở thành route; chỉ những file đặc biệt như `page.tsx`, `layout.tsx`, `loading.tsx` hoặc `error.tsx` có vai trò đặc biệt.

```text
apps/web/src/app/
├── page.tsx                    # /
├── menu/
│   ├── page.tsx                # /menu — danh sách món
│   └── [id]/
│       └── page.tsx            # /menu/:id — chi tiết món
├── staff/
│   └── page.tsx                # /staff
├── tables/
│   └── page.tsx                # /tables
├── orders/
│   └── page.tsx                # /orders
└── payments/
    └── page.tsx                # /payments
```

Các phân hệ mở rộng sau này có thể thêm `inventory`, `suppliers`, `customers`, `promotions` và `reports` theo cùng quy tắc.

## Dynamic route

`menu/[id]/page.tsx` cũng được Next.js tự động dùng làm route. Ký hiệu `[id]` nhận mã món trong URL. Ví dụ `/menu/coffee-milk` sẽ truyền `id = coffee-milk` vào page.

```tsx
type Props = {
  params: Promise<{ id: string }>;
};

export default async function MenuDetailPage({ params }: Props) {
  const { id } = await params;
  return <p>Đang xem món: {id}</p>;
}
```

Route folder chỉ tổ chức giao diện theo nghiệp vụ. API vẫn nằm ở NestJS và được gọi qua OpenAPI.
