import type { Example } from './lesson-examples';

export const practiceExamples: Record<string, Example[]> = {
  'custom-hooks': [
    { title: '1. Hook trả dữ liệu và hành động', code: `function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  // Functional updater đọc state mới nhất khi React batch update.
  return {
    count,
    increase: () => setCount(n => n + 1),
    reset: () => setCount(initial),
  };
}`, explanation: 'Import useState từ react. Hook gọi ở top level của component/hook, không trong điều kiện. initial dùng cho reset hiện tại; đổi prop không tự khởi tạo lại state.' },
    { title: '2. Hai instance và reset bằng key', code: `// Mỗi Counter gọi useCounter một lần: state thuộc Counter đó.
<div key={generation}>
  <Counter name="A" initial={0} />
  <Counter name="B" initial={10} />
</div>
// Trong handler cha: React unmount cây cũ, mount cây mới.
setGeneration(n => n + 1);`, explanation: 'Counter là component thật trong custom-hooks-demo.tsx. Reset bằng hook chỉ đổi một count; đổi key reset toàn cây con, nên dùng khi thực sự muốn bỏ state cũ.' },
  ],
  'async-await': [
    { title: '1. Thời điểm khởi chạy quyết định tổng thời gian', code: `// Giả sử A/B là timer độc lập, trả Promise.
const a = await delayResult('A', 400, signal);
const b = await delayResult('B', 700, signal); // bắt đầu sau A

// Lần chạy khác: gọi cả hai trước khi await.
const values = await Promise.all([
  delayResult('A', 400, signal),
  delayResult('B', 700, signal),
]);`, explanation: 'delayResult được định nghĩa trong async-await-demo.tsx, không gọi mạng. Tuần tự khoảng tổng delay; song song khoảng delay lớn nhất. Promise.all trả mảng theo thứ tự đầu vào.' },
    { title: '2. Cleanup phải đi kèm guard', code: `// current là useRef<AbortController | null>(null).
useEffect(() => () => { current.current?.abort(); }, []);

// Trong handler async:
const controller = new AbortController();
current.current = controller;
try {
  const value = await delayResult('A', 400, controller.signal);
  if (!controller.signal.aborted) setResult(value);
} catch (error) {
  if (!controller.signal.aborted) setResult(String(error));
}
// delayResult nghe abort để clearTimeout và reject Promise.`, explanation: 'Bản chạy còn guard finally và khóa busy chống chạy trùng. Hủy timer tiết kiệm công việc, guard chặn cập nhật UI muộn; Promise.all không tự hủy các Promise còn lại.' },
  ],
  'http-status': [
    { title: '1. Đọc response thật kể cả HTTP lỗi', code: `const path = '/lab/notes/missing'; // endpoint cố định, GET-only
const response = await fetch('/api' + path, {
  method: 'GET', cache: 'no-store', signal,
});
const body = await response.text(); // chỉ đọc stream một lần
console.log(response.status, response.ok, body);
// 404 là response; fetch không tự throw.`, explanation: 'signal là AbortSignal của request. Dùng text giữ body JSON hoặc body proxy nguyên văn; render bằng React text để không thực thi HTML từ response.' },
    { title: '2. Ba tình huống backend', code: `// GET qua Next proxy, không cần tài khoản.
const paths = [
  '/lab/notes',           // 200: danh sách notes
  '/lab/notes/missing',   // 404: không có id này
  '/lab/notes?fail=true', // 503: lỗi mô phỏng tại Nest
];
// Demo chỉ cho chọn ba path này, không nhận URL từ input.
// catch dành cho reject do mạng/hủy; status lấy từ response.`, explanation: 'Status hiển thị luôn lấy từ response thật, không gán theo nhãn nút. API/proxy phải chạy để quan sát status mong đợi. Body lỗi giúp phân biệt service lỗi với endpoint thiếu.' },
  ],
  'error-boundary': [
    { title: '1. Boundary class chuyển sang fallback', code: `import { Component, type ReactNode } from 'react';

class Boundary extends Component<
  { children: ReactNode }, { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p role="alert">Preview lỗi</p> : this.props.children;
  }
}`, explanation: 'Dùng trong Client Component. Boundary bắt lỗi render của con; không bắt lỗi chính nó, event handler, Promise bất đồng bộ hay server render.' },
    { title: '2. Đổi state để gây lỗi render, xóa nguyên nhân khi reset', code: `function FragilePreview({ crash }: { crash: boolean }) {
  if (crash) throw new Error('Lỗi render có chủ đích');
  return <p>Preview bình thường</p>;
}
// Handler không throw: render tiếp theo của con mới throw.
<Button onClick={() => setCrash(true)}>Gây lỗi</Button>

function reset() {
  setCrash(false); // sửa nguyên nhân trước khi thử lại
  setGeneration(n => n + 1); // key mới bỏ state failed
}`, explanation: 'Bản chạy truyền reset vào fallback và dùng generation làm key cho RenderBoundary. try/catch trong handler dành cho lỗi thao tác; boundary dành cho lỗi cây render.' },
  ],
  testing: [
    { title: '1. Hàm thuần là đơn vị nhỏ có thể kiểm tra', code: `// components/lab/practice/testing-functions.ts
export function sum(a: number, b: number): number { return a + b; }
export function isValidName(value: string): boolean {
  return value.trim().length >= 2;
}
// Browser demo chạy hai hàm này thật, so actual với expected.
// Không có mạng, random hoặc thời gian hệ thống.`, explanation: 'Quy tắc tên đơn giản tính độ dài chuỗi JavaScript sau trim, không phải validation tên người đầy đủ. Test ở ranh giới một/hai ký tự và chuỗi trắng.' },
    { title: '2. File Vitest chạy được trên hàm thật', code: `// Lưu cạnh testing-functions.ts thành testing-functions.test.ts.
import { describe, expect, it } from 'vitest';
import { isValidName, sum } from './testing-functions';

describe('sum', () => {
  it('cộng hai số dương', () => { expect(sum(2, 3)).toBe(5); });
  it('cộng số âm và số dương', () => { expect(sum(-2, 2)).toBe(0); });
});
describe('isValidName', () => {
  it.each([
    ['   ', false], [' a ', false], [' ab ', true],
  ])('tên %j có kết quả %s', (input, expected) => {
    expect(isValidName(input)).toBe(expected);
  });
});
// Từ apps/web, sau khi dự án có Vitest dev dependency:
// pnpm exec vitest run src/components/lab/practice/testing-functions.test.ts`, explanation: 'Đây là code test thực sự, không tự thêm dependency hoặc file test vào repo. Browser assertions không chạy Vitest. Unit test này không kiểm tra React, HTTP hay toàn bộ app.' },
  ],
};
