import type { Example } from './lesson-examples';

// Snippet rút gọn có chú thích; source trong metadata là bản chạy có null guard/cleanup.
export const advancedHooksExamples: Record<string, Example[]> = {
  'use-id': [
    { title: '1. Label cho mỗi instance', code: `const id = useId(); // Gọi hook ở top level.
return <><label htmlFor={id}>Tên</label><Input id={id} /></>;`, explanation: 'Hai instance tạo hai ID riêng. React giữ liên kết qua server render/hydration khi cây khớp nhau.' },
    { title: '2. Nối nhiều thuộc tính accessibility', code: `const id = useId();
return <><Input id={id} aria-describedby={id + '-hint'} />
  <p id={id + '-hint'}>Tên hiển thị công khai</p></>;
// List key lấy từ item.id trong dữ liệu, không gọi useId trong map.`, explanation: 'Một prefix có thể tạo nhiều ID liên quan. aria-describedby bổ sung hướng dẫn; vẫn cần label cho input.' },
  ],
  'layout-effect': [
    { title: '1. Đo trước paint, không vòng lặp state', code: `useLayoutEffect(() => {
  const node = box.current;
  const target = output.current;
  if (!node || !target) return;
  const height = node.getBoundingClientRect().height;
  // Chỉ định vị output riêng, không thay kích thước node đang đo.
  target.style.transform = 'translateY(' + (height + 8) + 'px)';
  return () => target.style.removeProperty('transform');
}, [expanded]);`, explanation: 'getBoundingClientRect đo border box theo pixel, có padding/border. Output rỗng thuộc quyền quản lý của effect; React không render children vào đó.' },
    { title: '2. Browser mount và cleanup', code: `const [visible, setVisible] = useState(false);
// Chỉ handler browser mount component có layout effect.
<Button onClick={() => setVisible(v => !v)}>Bật phần đo</Button>
{visible && <MeasuredBox expanded={expanded} />}
// Trong layout effect của MeasuredBox:
window.addEventListener('resize', measure);
// return cleanup: window.removeEventListener('resize', measure);`, explanation: 'SSR không có layout. Bản đầy đủ đo ngay sau commit rồi đăng ký resize và gỡ listener khi cleanup. Chỉ dùng layout effect khi cần chặn paint.' },
  ],
  'imperative-handle': [
    { title: '1. React 19 ref-as-prop', code: `type Handle = { focus: () => void; reset: () => void };
function Editor({ ref }: { ref: Ref<Handle> }) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    reset: () => { setValue(''); input.current?.focus(); },
  }), []); // Không capture value; setter state ổn định.
  return <Input ref={input} value={value} onChange={e => setValue(e.target.value)} aria-label="Nội dung" />;
}`, explanation: 'Import type Ref từ react. Handle chỉ lộ hai phương thức; không cần forwardRef trên React 19.' },
    { title: '2. Chỉ đọc handle khi tương tác', code: `const editor = useRef<Handle>(null);
<Editor ref={editor} />
<Button onClick={() => editor.current?.focus()}>Tập trung</Button>
<Button onClick={() => editor.current?.reset()}>Đặt lại</Button>
// Không dùng editor.current để tính JSX trong render.`, explanation: 'Ref có thể null khi chưa mount hoặc sau unmount. Optional chaining giữ handler an toàn; props phù hợp hơn cho giá trị khai báo.' },
  ],
  'external-store': [
    { title: '1. Store có snapshot cache được', code: `function createStore() {
  let count = 0;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => count, // Primitive ổn định nếu chưa thay đổi.
    getServerSnapshot: () => 0,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
    change(n: number) { count = n; listeners.forEach(fn => fn()); },
  };
}`, explanation: 'Không trả object mới mỗi lần getSnapshot. unsubscribe gỡ đúng listener, tránh rò subscription qua Strict Mode/unmount.' },
    { title: '2. Cô lập store theo demo', code: `const [store] = useState(createStore); // Factory thuần, mỗi instance riêng.
const count = useSyncExternalStore(
  store.subscribe, store.getSnapshot, store.getServerSnapshot
);
<Button onClick={() => store.change(store.getSnapshot() + 1)}>Tăng local</Button>`, explanation: 'Các function identity nằm trong store ổn định. getServerSnapshot luôn 0 khớp hydration; chỉ handler thay store, không dùng singleton SSR chứa dữ liệu người dùng.' },
  ],
  'action-state': [
    { title: '1. Chữ ký Action và pending', code: `const [result, action, pending] = useActionState(
  async (_previous: Result, data: FormData): Promise<Result> => {
    const name = String(data.get('name') ?? '').trim();
    if (!await wait()) return initial; // Timer bị hủy khi unmount.
    return name.length < 2
      ? { message: 'Tên quá ngắn', error: true }
      : { message: 'Đã lưu local: ' + name, error: false };
  }, initial
);
<form action={action}><Input name="name" aria-label="Tên" />
  <Button type="submit" disabled={pending}>Xác nhận</Button></form>`, explanation: 'wait là helper timer local trong source, không phải fetch. form action cung cấp Action context; previousState đứng trước FormData.' },
    { title: '2. Lỗi dự kiến và reset', code: `// Trong Action, lỗi nghiệp vụ giả lập trả state thay vì throw.
if (data.has('fail')) return { message: 'Lỗi local', error: true };
// Ở component cha:
const [version, setVersion] = useState(0);
<LocalActionForm key={version} statusButton={false} />
<Button onClick={() => setVersion(v => v + 1)}>Đặt lại</Button>`, explanation: 'Remount reset cả useActionState và uncontrolled input, cleanup hủy timer. Form Action hoàn tất bình thường tự reset input kể cả khi return state chứa lỗi; lỗi vẫn hiển thị.' },
  ],
  'optimistic-ui': [
    { title: '1. Optimistic setter trong Action', code: `const [confirmed, setConfirmed] = useState(0);
const [visible, addOptimistic] = useOptimistic(
  confirmed, (count: number, delta: number) => count + delta
);
// Trong async form Action:
addOptimistic(1);
if (!await wait()) return initial;
if (!data.has('fail')) setConfirmed(n => n + 1);`, explanation: 'Reducer thuần tạo lớp tạm. State gốc chỉ đổi sau thành công; source khóa submit lúc pending để không trộn nhiều request.' },
    { title: '2. Rollback không cần trừ tay', code: `// Trong Action, sau khi wait hoàn tất:
if (data.has('fail')) {
  return { message: 'Thất bại local, rollback', error: true };
}
// Không setConfirmed trên nhánh lỗi, không addOptimistic(-1).
// Khi Action kết thúc, visible trở về confirmed.`, explanation: 'Rollback là kết thúc lớp optimistic khi base state không đổi. Nút reset ngoài form remount bộ đếm và hủy timer; không có API thật.' },
  ],
  'form-status': [
    { title: '1. Hook React DOM ở component con', code: `import { useFormStatus } from 'react-dom';
function Submit() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>
    {pending ? 'Đang gửi local…' : 'Gửi local'}
  </Button>;
}`, explanation: 'Hook đọc form cha gần nhất; gọi trong cùng component tạo form sẽ không đọc được chính form đó.' },
    { title: '2. Form thật sự chờ Action', code: `// action là dispatch từ useActionState với reducer async dùng wait local.
return <form action={action}>
  <Input name="name" aria-label="Tên người học" />
  <Submit /> {/* useFormStatus chạy dưới form này. */}
</form>;`, explanation: 'Trạng thái pending đến từ Action đang thực thi, không cần tự viết boolean hoặc effect để đồng bộ nút.' },
  ],
  'effect-event': [
    { title: '1. Đọc nhãn mới nhất trong timer', code: `const onTick = useEffectEvent(() => {
  setLast(label); // Đọc label của render đã commit mới nhất.
  setTicks(n => n + 1);
});
useEffect(() => {
  const timer = setInterval(() => onTick(), interval);
  return () => clearInterval(timer); // Dọn timer cũ/unmount.
}, [interval]);`, explanation: 'label thay đổi không restart timer. interval quyết định đồng bộ nên vẫn là dependency; Effect Event không đưa vào dependency.' },
    { title: '2. Giới hạn nơi gọi', code: `// Đúng: callback đăng ký bên trong effect gọi Effect Event.
useEffect(() => {
  const timer = setInterval(() => onTick(), interval);
  return () => clearInterval(timer);
}, [interval]);
// Không gọi onTick trong render/onClick; không truyền sang component con.
// Nếu đổi roomId phải reconnect, giữ roomId trong dependency thật.`, explanation: 'Effect Event không phải cách bỏ dependency tùy tiện. Demo dừng bằng unmount Clock để cleanup; chạy lại có state nhịp mới.' },
  ],
};
