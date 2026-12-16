# 020 — Quyết định lộ trình React/FE

Yêu cầu hiện tại cho phép triển khai full Lab làm reference, không chỉ review hoặc bảng lựa chọn. Bảo toàn phần tham khảo `/stack` và sample, không mở rộng nghiệp vụ cafe.

Thứ tự học: cấu trúc app → nền tảng HTML/CSS/JS/browser → React core → hooks/effects/async → render/concurrency → hooks nâng cao → form/full-stack → kiến trúc/công cụ. Mỗi demo không phụ thuộc AWS/DB; các request giả có nhãn và timeout cleanup/abort.

Nguồn chính thức: [React hooks](https://react.dev/reference/react/hooks), [Effect không cần thiết](https://react.dev/learn/you-might-not-need-an-effect), [Effect Event](https://react.dev/reference/react/useEffectEvent), [MDN nền tảng](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core).

Hook không phải mục tiêu tự thân: ưu tiên state tối thiểu, render thuần, event handler cho hành động, effect đồng bộ external system. Memo/transition không làm logic đúng thay test và không chạy JS song song trên worker. useInsertionEffect dành cho CSS-in-JS library; useDebugValue phục vụ DevTools; không bịa demo app cần chúng. useFormStatus đến từ react-dom và phải ở con của form. useOptimistic/useActionState cần đúng Action/Transition context. useEffectEvent chỉ gọi trong effect, không dùng để né dependency.

Parallel ownership: web-basics/** + web-basics metadata; rendering/** + rendering metadata; advanced-hooks/** + advanced metadata. Main ghép curriculum/docs/route và nghiệm thu.
