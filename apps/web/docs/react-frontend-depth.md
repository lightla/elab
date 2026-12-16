# Lab React và nền tảng frontend

Lab là reference đầy đủ theo phạm vi 52 bài hiện tại, không phải tuyên bố bao phủ toàn bộ React/browser. Người học có thể tự dựng sample app riêng bằng các nguyên lý trong đó.

## Lộ trình 8 chặng

1. Cấu trúc app, TypeScript, server/client boundary, SSR/hydration.
2. HTML semantic, CSS box model/Flex/Grid/container queries, lexical closure, immutable data, event loop, browser storage, accessibility.
3. Component/props/children, routing/layout, events/batching, reducer, stable keys, ref, provider scope, derived data.
4. Effect setup/cleanup, custom hooks, async/await, error boundary.
5. Render/commit/snapshot, effect dependency, memo/useMemo/useCallback, transition, deferred value, Suspense/use, portal/dialog và Activity.
6. useId, useLayoutEffect, useImperativeHandle, useSyncExternalStore, useActionState, useOptimistic, useFormStatus và useEffectEvent.
7. Form/schema, HTTP/CRUD, status/errors, Nest DI, OpenAPI, auth/guard và ranh giới bảo mật FE.
8. Feature organization, URL state, notifications và testing.

`/react-guide` có 18 built-in hooks từ `react`, hook `useFormStatus` từ `react-dom` và API `use`. `useDebugValue` và `useInsertionEffect` có snippet/giải thích đúng phạm vi DevTools/tác giả thư viện, không giả có UI demo cho chúng. Các API không nên dùng tùy tiện được đánh dấu rõ.

## Cách đọc một bài

Đọc nhiệm vụ → đoán kết quả → thử demo → đọc giải thích ⓘ → lần theo source → đọc từng code example → tự biến đổi → dùng checkpoint kiểm tra lại. Các đoạn rút gọn không luôn là file độc lập có thể paste chạy; source được chỉ ra là bản đầy đủ.

Demo Actions/transitions/Suspense/realtime EventTarget dùng timer/event local có nhãn, không gửi request cloud/backend. Bài HTTP & CRUD mới gọi Nest API thật. Không nhập dữ liệu thật vào storage/form demo; key storage dành riêng cho bài và thao tác chỉ key đó.

## Những cơ chế cần hiểu sâu

- Render là tính UI thuần, có thể chạy lại/bỏ đi. Commit mới ghi DOM; browser layout/paint là bước khác. Không dùng render-count ref hoặc busy-loop để bịa benchmark.
- State thuộc snapshot render; setter không sửa biến handler đang chạy. Functional updater và reducer phải thuần. Closure giữ binding, không tự deep-clone object.
- Effect đồng bộ external system, cleanup đối xứng setup. Derived data không cần effect. Dependency so sánh theo identity; không tắt lint để giấu stale closure. Strict Mode dev có thể kiểm tra setup/cleanup thêm.
- Memo là tối ưu không phải semantic guarantee; cần Profiler/đo lường riêng. Lab không tự khẳng định React Compiler đã bật hoặc công bố benchmark.
- Transition/deferred là ưu tiên render, không Web Worker, không debounce và không bảo đảm nhìn thấy pending với mọi tốc độ máy. Async demo có khoảng chờ local cho pending Action, không làm CPU chậm cố ý.
- `use` đọc Promise identity ổn định; Suspense cho pending, Error Boundary cho rejected/render error. Không tạo Promise mới mỗi render hoặc dùng try/catch quanh use.
- `useActionState` không mặc định là Server Function. `useOptimistic` cần Action context; state gốc chỉ cập nhật sau xác nhận. Expected error trả structured state; unexpected error có chiến lược khác.
- `useFormStatus` phải ở descendant của form. Input uncontrolled được reset khi form Action hoàn tất bình thường, kể cả Action trả state lỗi; source chỉ rõ hành vi này.
- Client Component vẫn có thể prerender server. HTML/hydration ban đầu phải nhất quán; browser/time/storage trong handler/effect hoặc qua cơ chế snapshot có chủ ý.
- Activity giữ state/DOM khi ẩn nhưng dọn effects; conditional unmount làm mất state. Portal đổi DOM placement chứ không tự quản lý focus; demo dùng native dialog.
- JSX escape text không thay sanitize rich HTML, URL policy, CSP, CSRF hoặc authorization server. Demo security không execute payload và không điều hướng URL input.

## Những chủ đề chưa biến thành bài production đầy đủ

Web Worker, service worker/PWA/offline strategy, virtualization, Core Web Vitals thực đo, profiling thực địa, React Compiler rollout, Next server caching/invalidation nâng cao, real Server Actions với authorization và distributed deployment vẫn cần nghiên cứu/triển khai/test riêng. Không nên đổi tên demo local thành tính năng production để làm danh sách trông đầy đủ.

## Kiểm tra

```bash
node scripts/check-learning-content.mjs
pnpm --filter web lint
pnpm --filter web build
```

Script kiểm tra số lượng/slug/metadata/examples/source paths và hook links, không chứng minh tương tác. Browser kiểm tra pending/success/error/rollback/reset, focus, cleanup, subscription, storage reload, native dialog, hydration và CSS thật; kết quả ở artifact 020.

Smoke HTTP tùy chọn: `node scripts/check-learning-content.mjs http://localhost:20481`. Với Next streaming, `notFound()` có thể render not-found + noindex sau khi header 200 đã gửi; không viết test giả định mọi trang not-found đều trả HTTP 404. Đây là hành vi framework, không phải cho phép hiển thị nội dung bài không tồn tại. Xem [not-found convention](https://nextjs.org/docs/app/api-reference/file-conventions/not-found).

## Nguồn

[React Learn](https://react.dev/learn), [React hooks](https://react.dev/reference/react/hooks), [React DOM](https://react.dev/reference/react-dom), [MDN Core](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core). Từng bài/guide có link API tương ứng; không học theo snippet cũ mà bỏ qua caveat của API hiện tại.
