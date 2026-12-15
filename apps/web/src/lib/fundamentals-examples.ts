import type { Example } from './lesson-examples';

// Các trích đoạn theo đúng demo; source của lesson chứa bản chạy đầy đủ.
export const fundamentalsExamples: Record<string, Example[]> = {
  typescript: [
    { title: '1. status thu hẹp union', code: `type Result = { status: 'idle' }
  | { status: 'success'; profile: { name: string } }
  | { status: 'error'; message: string };
// Chỉ nhánh success có profile.
if (result.status === 'success') return result.profile.name;`, explanation: 'Union ngăn success thiếu profile và error thiếu message trong code đã typecheck. Đây là kiểu tĩnh, không tự kiểm tra JSON.' },
    { title: '2. Guard kiểm tra unknown lúc chạy', code: `function isProfile(value: unknown): value is { name: string } {
  return typeof value === 'object' && value !== null
    && 'name' in value && typeof value.name === 'string'
    && value.name.trim().length > 0;
}
const value: unknown = JSON.parse(json);
// Demo bọc parse trong try/catch để xử lý lỗi cú pháp.`, explanation: 'Guard kiểm tra object, null, trường name và chuỗi không rỗng. Không ép kiểu JSON bằng as Profile để bỏ qua dữ liệu sai.' },
  ],
  events: [
    { title: '1. Updater nối tiếp trong queue', code: `function addThree() {
  setCount(previous => previous + 1);
  setCount(previous => previous + 1);
  setCount(previous => previous + 1);
}
// onClick={addThree}: truyền hàm, không gọi trong render.`, explanation: 'Ba updater thuần nhận lần lượt kết quả trước nên tổng tăng 3. Không thêm side effect vào updater vì React có thể gọi lại để kiểm tra tính thuần.' },
    { title: '2. Thí nghiệm snapshot có chủ ý', code: `// Nút "Thử snapshot: chỉ tăng 1" trong demo.
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);
// Cả ba cùng yêu cầu replacement bằng snapshot count + 1.`, explanation: 'Nếu snapshot là 3, cả ba yêu cầu đặt 4. Đây là thí nghiệm để hiểu replacement, không phải cách tăng 3. Batching gom cập nhật nhưng không đổi biến count trong handler.' },
  ],
  lists: [
    { title: '1. ID được tạo khi thêm', code: `// Trong submit handler sau khi kiểm tra title.
const item = { id: crypto.randomUUID(), title: title.trim() };
setItems(previous => [...previous, item]);
// Không sinh ID trong render hay trong updater.`, explanation: 'Tên có thể trùng nhưng ID riêng và giữ nguyên suốt đời hàng. Spread tạo array mới thay vì mutate array cũ.' },
    { title: '2. key giữ state của hàng', code: `items.map(item => <ListRow key={item.id} item={item}
  onRemove={removedId => setItems(previous =>
    previous.filter(entry => entry.id !== removedId))} />)
// ListRow giữ done bằng useState(false).
// Đảo: setItems(previous => [...previous].reverse());`, explanation: 'Đảo danh sách vẫn giữ done theo ID. key là thông tin cho React, không phải prop; item.id vẫn được truyền trong item. Xóa hàng sẽ unmount và bỏ state của nó.' },
  ],
  refs: [
    { title: '1. DOM ref dùng cho focus', code: `const inputRef = useRef<HTMLInputElement>(null);
<Input ref={inputRef} value={text}
  onChange={event => setText(event.target.value)} />
// Trong handler nút Focus:
inputRef.current?.focus();`, explanation: 'Ref ban đầu null, React gắn DOM input sau commit. Optional chaining xử lý khi node chưa tồn tại; nội dung input vẫn do state quản lý.' },
    { title: '2. Ref không yêu cầu render', code: `const clicksRef = useRef(0);
const [visibleClicks, setVisibleClicks] = useState(0);
// Handler nút tăng:
clicksRef.current += 1;
// Handler nút đọc riêng:
setVisibleClicks(clicksRef.current);
// JSX hiển thị visibleClicks, không đọc current trong render.`, explanation: 'Giữ giá trị ẩn trong ref; chỉ chụp sang state khi người dùng yêu cầu hiển thị. Render do gõ input không tự cập nhật snapshot đó.' },
  ],
  context: [
    { title: '1. Provider sở hữu state', code: `const [count, setCount] = useState(0);
const [tone, setTone] = useState<'muted' | 'accent'>('muted');
return <CounterContext.Provider value={{ count, tone,
  increment: () => setCount(value => value + 1),
  toggleTone: () => setTone(value =>
    value === 'muted' ? 'accent' : 'muted'),
}}>{children}</CounterContext.Provider>;`, explanation: 'Đoạn trong CounterProvider. Context truyền giá trị và hành động; useState giữ dữ liệu. Hai instance provider có hai state riêng.' },
    { title: '2. Consumer đọc provider gần nhất', code: `function useCounter() {
  const value = useContext(CounterContext);
  if (!value) throw new Error('Counter consumer cần CounterProvider.');
  return value;
}
// CounterBadge đọc count/tone; CounterControls đọc increment/toggleTone.
// CounterPanel không cần nhận rồi chuyển tiếp các props này.`, explanation: 'Default null giúp phát hiện đặt consumer ngoài provider. Demo bọc A và B độc lập; tone chỉ chọn class màu badge chứ không ghi theme vào document.' },
  ],
  'derived-state': [
    { title: '1. Chỉ lưu đầu vào người dùng', code: `const [query, setQuery] = useState('');
const [onlyPending, setOnlyPending] = useState(false);
const normalizedQuery = query.trim().toLowerCase();
const visibleTopics = topics.filter(topic =>
  topic.title.toLowerCase().includes(normalizedQuery)
  && (!onlyPending || !topic.completed));`, explanation: 'Mỗi render dùng đầu vào hiện tại để tính kết quả. Không cần useEffect hoặc setVisibleTopics; danh sách bốn hàng chưa cần useMemo.' },
    { title: '2. UI cùng đọc kết quả tính được', code: `<p role="status">{visibleTopics.length}/{topics.length} chủ đề phù hợp</p>
<ul>{visibleTopics.map(topic =>
  <li key={topic.id}>{topic.title} ·
    {topic.completed ? 'Đã học' : 'Chưa học'}</li>)}</ul>
// Reset hai state gốc trong handler:
setQuery('');
setOnlyPending(false);`, explanation: 'Count và danh sách luôn dùng cùng kết quả. Memo chỉ có ích khi tính toán tốn kém đã được đo; không dựa vào cache để đảm bảo tính đúng.' },
  ],
};
