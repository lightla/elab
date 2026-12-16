# Đọc Workflow Lab từ góc nhìn React

Mở `/workflows`. Không cần API, PostgreSQL hay AWS. Miền sách là ví dụ tự viết. Đừng học mọi pattern cùng lúc: trước hết hiểu vì sao bấm nút làm snapshot hiển thị thay đổi.

## Ba lớp, ba trách nhiệm

```text
app/workflows/page.tsx                   Server Component: ghép nội dung học
  ├── lib/workflow-learning.ts           mô tả vấn đề, invariant, code minh họa
  └── components/lab/workflows/
        workflow-simulator.tsx          Client Component: chọn và xem bước
          └── lib/workflow-simulator.ts pure engine: thực hiện và chụp state
```

`page.tsx` không cần `use client`: render bài viết và truyền vị trí component tương tác. Chỉ simulator cần state/event. Import Client Component không biến mọi phần của page thành Client Component.

## State tối thiểu

Đoạn rút gọn từ component thật:

```tsx
const [scenario, setScenario] = useState<ScenarioName>('happy-path');
const [index, setIndex] = useState(0);
const run = useMemo(() => runScenario(scenario), [scenario]);
const step = run.steps[index];
```

Chỉ lựa chọn và vị trí là state của UI. `run`, `step`, số sách và số effect đều suy ra được; không thêm nhiều state rồi dùng effect đồng bộ chúng. Như vậy không có tình huống UI giữ số đếm của kịch bản cũ trong snapshot mới.

`runScenario` chạy toàn bộ kịch bản và trả snapshots. Nút tiếp/lùi chỉ đổi snapshot đang xem, không gửi ACK thật và không chạy worker background. Quay lại bước cũ không rollback database; nó giống tua lại một bản ghi mô phỏng.

## Vì sao không useEffect?

Không có hệ thống bên ngoài cần đồng bộ. Engine là hàm thuần, có thể gọi khi render. `useMemo` chỉ tránh tính lại khi `index` thay đổi; bỏ `useMemo` vẫn phải đúng. React có thể tính lại, vì vậy engine không được gửi request, ghi localStorage, sửa biến toàn cục hay dựa vào thời gian hiện tại.

Đổi kịch bản và reset index trong cùng event:

```tsx
onChange={event => {
  setScenario(event.target.value as ScenarioName);
  setIndex(0);
}}
```

React batch các cập nhật từ event. Không cần effect “khi scenario đổi thì reset index”, vốn tạo một lượt render trung gian có thể dùng index vượt độ dài kịch bản mới. Type assertion ở đây dựa vào option tĩnh do app tạo; với input từ mạng vẫn cần validation runtime.

Nút tiến dùng functional updater `setIndex(value => value + 1)`; nút disable ở biên. `useId` nối label với select, không dùng nó làm ID operation hay key dữ liệu.

## Tách component khi nào?

`QueueView` nhận rows qua props và chỉ render bảng. Nó không nhận setter, không gọi engine, không giữ bản sao rows bằng state. Tách vì có trách nhiệm hiển thị rõ và markup riêng, không phải cứ mỗi thẻ HTML thành một component.

Engine tạo bản sao từng array/object trong snapshot. Nếu snapshot sau dùng lại object của snapshot trước rồi sửa nó, nút lùi sẽ hiển thị lịch sử đã bị thay đổi. Checker có test sửa bản sao và chạy lại để phát hiện điều này.

## Bốn buổi tự làm, mỗi buổi một mục tiêu

1. **State và dữ liệu suy ra:** hiển thị thêm `messages.length` mà không tạo `useState` mới. Tự kiểm tra reset/đổi kịch bản. Giải thích được dữ liệu nào là nguồn sự thật.
2. **Props và component:** tách bảng Outbox thành component nhận `rows`, giữ UI và logic engine không đổi. Chọn outbox-recovery, đi lùi để chứng minh view vẫn đúng.
3. **Kiểm thử invariant:** đọc `scripts/check-workflow-simulator.mjs`; trong bản thử riêng, bỏ nhánh dedup của `commit`. Chạy checker phải fail, rồi khôi phục. Không sửa expected thành số sai để làm test xanh.
4. **Ranh giới thật/giả:** tự viết interface repository và một adapter in-memory mới trong sample của bạn. Nêu boundary atomic trước khi thêm DB. Đừng gọi `Set` trong process là cơ chế chống trùng production.

Tiêu chí hiểu: tự giải thích được “2 lần giao nhưng 1 tác động”, “job xong nhưng outbox còn pending”, và vì sao reload app làm mất toàn bộ model. Không cần thuộc tên package.

## Đối chiếu

```bash
node scripts/check-workflow-simulator.mjs
pnpm --filter web lint
pnpm --filter web build
```

Kiểm tra browser thêm: đổi từ kịch bản dài ở bước cuối sang kịch bản ngắn, tiến/lùi/reset, chọn bằng bàn phím, quan sát message/attempt/outbox. Test engine không chứng minh event handler hoặc layout hiển thị đúng.

Đọc tiếp [thiết kế backend chuyên sâu](../../api/docs/workflow-design-deep-dive.md). Contracts/pseudocode trong tài liệu không phải endpoint đã tồn tại.
