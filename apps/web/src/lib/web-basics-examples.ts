import type { Example } from './lesson-examples';

export const webBasicsExamples: Record<string, Example[]> = {
  'semantic-html': [
    { title: 'Link và button có nhiệm vụ khác nhau', code: `<a href="#ket-qua">Đi tới kết quả</a>
<button type="button" onClick={showHelp}>Mở hướng dẫn</button>
// Link có href để điều hướng; button có hành vi bàn phím native.`, explanation: 'Không dùng div có onClick thay button. type=button tránh submit ngoài ý muốn khi nằm trong form.' },
    { title: 'Form local vẫn có ngữ nghĩa submit', code: `<form onSubmit={event => {
  event.preventDefault(); // Demo local không điều hướng/gửi server.
  const name = new FormData(event.currentTarget).get('name');
  showResult(String(name ?? '').trim());
}}>
  <label htmlFor="learner">Tên người học</label>
  <input id="learner" name="name" required />
  <button type="submit">Gửi form local</button>
</form>`, explanation: 'name tạo trường FormData; id nối label. required kiểm tra rỗng, nhưng handler vẫn cần xử lý chuỗi chỉ có khoảng trắng.' },
  ],
  'css-layout': [
    { title: 'Width và box model', code: `.box {
  width: 200px;
  padding: 12px;
  border: 2px solid var(--primary);
  box-sizing: border-box; /* Border box tổng cộng 200px. */
}
/* content-box: border box = 200 + 24 + 4 = 228px.
   Margin nằm ngoài border, không cộng vào width của border-box. */`, explanation: 'Control padding và box-sizing trong demo thay đổi CSS thật. Tailwind reset thường đặt border-box; demo ghi đè tường minh để so sánh.' },
    { title: 'Flex một chiều và Grid hai chiều', code: `.flex { display: flex; flex-wrap: wrap; gap: 12px; }
.flex > * { flex: 1 1 120px; }
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px; /* Khoảng cách giữa track, không phải padding. */
}`, explanation: 'Flex phân phối không gian theo từng dòng khi wrap; Grid giữ các cột chung. Ba item giúp thấy khác biệt ở dòng cuối.' },
  ],
  'responsive-css': [
    { title: 'Container thật nhận chiều rộng', code: `.preview { container-type: inline-size; container-name: preview; }
.cards { display: grid; grid-template-columns: minmax(0, 1fr); }
@container preview (min-width: 480px) {
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}`, explanation: 'Query đo inline size của ancestor container, không đo viewport. Query áp dụng cho con .cards, không dùng để tự đổi kích thước ancestor.' },
    { title: 'Control chỉ chỉnh kích thước, CSS quyết định layout', code: `const [width, setWidth] = useState(320);
<input aria-label="Chiều rộng container" type="range"
  min="240" max="760" value={width}
  onChange={event => setWidth(Number(event.target.value))} />
<div className="preview" style={{ width, maxWidth: '100%' }}>
  <div className="cards">{/* Các card */}</div>
</div>`, explanation: 'maxWidth tránh tràn vùng học. Nếu parent nhỏ hơn 480px thì kéo slider cao vẫn không ép query hai cột; không gọi đây là mô phỏng viewport điện thoại.' },
  ],
  'javascript-closures': [
    { title: 'Lexical binding riêng cho mỗi lần gọi', code: `function captureCount(count: number) {
  return () => count; // Giữ binding tham số của lần gọi này.
}
const read = captureCount(2);
const next = captureCount(5);
read(); // 2
next(); // 5`, explanation: 'Closure truy cập môi trường lexical. Snapshot ở đây đến từ binding riêng chứa số, không có nghĩa closure luôn giữ bản sao mọi giá trị.' },
    { title: 'Lưu function vào state cần wrapper', code: `const [count, setCount] = useState(0);
const [read, setRead] = useState<() => number>(() => captureCount(0));
function capture() {
  setRead(() => captureCount(count)); // Wrapper trả function cần lưu.
}
// setRead(captureCount(count)) sẽ bị hiểu như updater.
// Tăng count không sửa binding mà read cũ đang giữ.`, explanation: 'Mỗi render có count riêng. Bấm chụp mới rồi tăng và gọi closure để so sánh kết quả chụp với count hiện tại.' },
  ],
  'immutable-data': [
    { title: 'Copy theo đường dẫn object lồng nhau', code: `const next = items.map(item => item.id === id
  ? { ...item, progress: { ...item.progress, done: !item.progress.done } }
  : item);
// Array, item được sửa và progress của nó đều có reference mới.
// Item khác giữ reference cũ vì không bị mutate.`, explanation: 'Chỉ [...items] rồi sửa next[0].progress.done vẫn mutate object chung. Spread là shallow copy, cần sao chép từng tầng đang sửa.' },
    { title: 'Xóa và thêm không sửa array gốc', code: `const without = items.filter(item => item.id !== id);
const added = [...items, {
  id: 3, title: 'Thử JavaScript', progress: { done: false }
}];
// Không dùng splice/push trực tiếp trên array trong state.
// Với update dựa trên state mới nhất: setItems(prev => prev.filter(...)).`, explanation: 'Demo hiển thị snapshot trước và sau. Snapshot trước không được thay đổi sau khi toggle một trường lồng nhau hoặc xóa phần tử.' },
  ],
  'event-loop': [
    { title: 'Đồng bộ → microtask → task', code: `const output = ['đồng bộ bắt đầu'];
setTimeout(() => output.push('task'), 0);
queueMicrotask(() => output.push('microtask'));
output.push('đồng bộ kết thúc');
// Sau khi handler kết thúc: microtask chạy trước task timer.
// 0ms không phải cam kết thời gian thực hay thời điểm paint.`, explanation: 'Demo dùng callback thật và ghi log theo thứ tự thực thi. React có thể batch nhiều setState nên log không đo được số lần paint.' },
    { title: 'Khóa run và cleanup', code: `// Trong handler, dùng ref để khóa đồng bộ trước lần commit tiếp theo.
if (active.current) return;
let cancelled = false;
const timer = setTimeout(() => { if (!cancelled) finish(); }, 0);
active.current = { cancel() { cancelled = true; clearTimeout(timer); } };
queueMicrotask(() => { if (!cancelled) recordMicrotask(); });
// Effect chỉ đăng ký cleanup, không setState khi setup.
useEffect(() => () => {
  active.current?.cancel(); active.current = null;
}, []);`, explanation: 'Đoạn rút gọn dùng finish/recordMicrotask làm callback UI. Bản chạy đầy đủ mở khóa khi task xong; hủy và unmount vô hiệu cả microtask không thể unschedule.' },
  ],
  'browser-storage': [
    { title: 'Đọc sau thao tác, không đọc trong render', code: `const key = 'moka:lab:web-basics:note:v1';
const [note, setNote] = useState(''); // Server/client cùng giá trị đầu.
function load() {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null && stored.length > 240) throw new Error('Quá dài');
    setNote(stored ?? '');
  } catch { setStatus('Không thể đọc storage'); }
}`, explanation: 'Browser có thể ném SecurityError. Không liệt kê key khác, không đọc token và không cần effect setState khi mount.' },
    { title: 'Chỉ ghi và xóa key của demo', code: `try {
  localStorage.setItem('moka:lab:web-basics:note:v1', note);
} catch { setStatus('Không thể lưu: có thể hết quota hoặc bị chặn'); }
// Trong handler xóa (cũng cần try/catch):
localStorage.removeItem('moka:lab:web-basics:note:v1');
// Không dùng clear(): nó xóa toàn bộ localStorage của origin.`, explanation: 'Storage lưu chuỗi và đồng bộ, nên chỉ giữ ghi chú ngắn. Không lưu bí mật; localStorage không phải kho bảo mật hoặc database server.' },
  ],
  'web-accessibility': [
    { title: 'Label và lỗi liên kết input', code: `<label htmlFor={id}>Tên hiển thị</label>
<Input id={id} ref={input} value={name}
  onChange={event => setName(event.target.value)}
  aria-invalid={invalid} aria-describedby={invalid ? errorId : hintId} />
{invalid && <p id={errorId}>Vui lòng nhập tên.</p>}
<p id={hintId}>Tên không chỉ gồm khoảng trắng.</p>`, explanation: 'Tên trường và lỗi có thể được trình đọc màn hình liên kết. aria-invalid không tự validation; handler xác định lỗi, CSS giữ focus nhìn thấy.' },
    { title: 'Focus sau lỗi và live status', code: `const input = useRef<HTMLInputElement>(null);
function submit(event: React.FormEvent) {
  event.preventDefault();
  if (!name.trim()) {
    setInvalid(true);
    setStatus('Chưa xác nhận: cần nhập tên.');
    input.current?.focus(); // Đọc ref trong handler, không phải render.
  }
}
<p role="status" aria-atomic="true">{status}</p>`, explanation: 'role=status tạo phản hồi polite. Tab/Shift+Tab theo DOM, button native hỗ trợ Enter/Space; cần tự thử bàn phím và trình đọc màn hình, không suy ra đạt chuẩn chỉ từ code.' },
  ],
};
