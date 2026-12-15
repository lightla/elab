import type { Lesson } from './lessons';

// Dữ liệu tĩnh để parent ghép vào curriculum; không import dispatcher vào dữ liệu.
export const fundamentalsLessons: Lesson[] = [
  {
    slug: 'typescript', title: 'TypeScript, Union & Unknown', group: 'Full-stack',
    description: 'Kiểm tra JSON và biểu diễn kết quả bằng discriminated union.',
    why: 'Kiểu tĩnh giúp phát hiện lỗi khi phát triển. Dữ liệu ngoài vẫn cần kiểm tra runtime; union mô tả chính xác trường có mặt ở từng trạng thái.',
    source: 'apps/web/src/components/lab/fundamentals/typescript-demo.tsx',
    code: `type Result = { status: 'idle' }
  | { status: 'success'; profile: { name: string } }
  | { status: 'error'; message: string };
const value: unknown = JSON.parse(json);
// isProfile(value) kiểm tra runtime trước khi đọc name.`,
    exercise: 'Kiểm tra JSON ban đầu, thử mẫu name là số, JSON lỗi cú pháp và name chỉ có khoảng trắng. Sửa lại thành chuỗi hợp lệ.',
    check: 'UI chuyển idle/error/success; chỉ nhánh success đọc profile. TypeScript không chạy validation JSON thay cho guard.',
  },
  {
    slug: 'events', title: 'Events, Snapshot & Batching', group: 'React',
    description: 'So sánh ba updater với ba replacement trong cùng handler.',
    why: 'Handler đọc state của render hiện tại. Functional updater nối tiếp các cập nhật phụ thuộc giá trị trước, kể cả khi React batch chúng.',
    source: 'apps/web/src/components/lab/fundamentals/events-demo.tsx',
    code: `setCount(previous => previous + 1);
setCount(previous => previous + 1);
setCount(previous => previous + 1);
// Ba updater thuần làm tăng 3.`,
    exercise: 'Từ 0 bấm Tăng 3, rồi thử snapshot. Đọc giải thích snapshot và đặt lại.',
    check: 'Updater tăng 3; ba replacement count + 1 chỉ tăng 1. Không gọi side effect bên trong updater.',
  },
  {
    slug: 'lists', title: 'Lists & Stable Keys', group: 'React',
    description: 'Thêm, xóa, đảo danh sách và quan sát state từng hàng.',
    why: 'ID bền vững giúp React giữ identity khi sibling đổi vị trí. Index làm key dễ gắn nhầm state khi thêm/xóa hoặc sắp xếp.',
    source: 'apps/web/src/components/lab/fundamentals/lists-demo.tsx',
    code: `const item = { id: crypto.randomUUID(), title: title.trim() };
setItems(previous => [...previous, item]);
// Render: items.map(item => <ListRow key={item.id} item={item} ... />)`,
    exercise: 'Thêm hai chủ đề trùng tên, đánh dấu một hàng Đã học, đảo thứ tự rồi xóa hàng khác. Xóa hết và thêm lại.',
    check: 'Các hàng trùng tên có ID riêng. State Đã học theo ID khi đảo; hàng bị xóa mất state cục bộ.',
  },
  {
    slug: 'refs', title: 'Refs, DOM & State', group: 'React',
    description: 'Focus input và đọc ref ẩn thành snapshot hiển thị.',
    why: 'Ref giữ tham chiếu qua render mà không kích hoạt render. State dùng cho dữ liệu hiển thị; DOM ref dùng cho thao tác như focus.',
    source: 'apps/web/src/components/lab/fundamentals/refs-demo.tsx',
    code: `const inputRef = useRef<HTMLInputElement>(null);
const clicksRef = useRef(0);
// Handler: inputRef.current?.focus();
// Handler: setVisibleClicks(clicksRef.current);`,
    exercise: 'Focus ô nhập, gõ nội dung. Bấm Tăng ref ẩn ba lần, rồi Đọc ref vào state.',
    check: 'Focus đưa con trỏ vào input. Snapshot chỉ đổi khi đọc vào state; gõ input không tự chụp lại ref.',
  },
  {
    slug: 'context', title: 'Context & Provider Scope', group: 'React',
    description: 'Hai provider độc lập chia sẻ counter và màu badge cho con.',
    why: 'Context đưa dữ liệu đến consumer trong cây con mà không chuyển tiếp props qua mọi tầng. Provider gần nhất quyết định giá trị đọc được.',
    source: 'apps/web/src/components/lab/fundamentals/context-demo.tsx',
    code: `<CounterProvider><CounterPanel title="Provider A" /></CounterProvider>
<CounterProvider><CounterPanel title="Provider B" /></CounterProvider>
// CounterBadge và CounterControls cùng gọi useCounter().`,
    exercise: 'Tăng A hai lần, đổi màu A, rồi tăng B một lần và đổi màu B.',
    check: 'A và B giữ số/màu riêng. Badge và controls chia sẻ cùng provider; theme toàn app không đổi.',
  },
  {
    slug: 'derived-state', title: 'Derived State & Filtering', group: 'React',
    description: 'Lọc chủ đề ngay trong render từ hai state đầu vào.',
    why: 'Dữ liệu tính được không cần sao chép vào state rồi đồng bộ bằng effect. Ít nguồn dữ liệu hơn giúp tránh kết quả bị lệch.',
    source: 'apps/web/src/components/lab/fundamentals/derived-state-demo.tsx',
    code: `const normalizedQuery = query.trim().toLowerCase();
const visibleTopics = topics.filter(topic =>
  topic.title.toLowerCase().includes(normalizedQuery)
  && (!onlyPending || !topic.completed));`,
    exercise: 'Tìm EVENTS với khoảng trắng, bật chỉ bài chưa học, tìm Props rồi xóa bộ lọc.',
    check: 'Danh sách và số lượng cập nhật cùng render; Props bị ẩn khi chỉ bài chưa học. Không có effect hoặc state kết quả. Chưa cần memo cho bốn hàng.',
  },
];
