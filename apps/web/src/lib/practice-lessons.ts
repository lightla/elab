import type { Lesson } from './lessons';

export const practiceLessons: Lesson[] = [
  {
    slug: 'custom-hooks', title: 'Custom Hooks & State Boundary', group: 'React',
    description: 'Tái sử dụng logic với hai bộ đếm độc lập và reset rõ ràng.',
    why: 'Hook chia sẻ quy tắc chứ không chia sẻ state. Mỗi component gọi hook sở hữu một instance riêng; key mới tạo ranh giới vòng đời mới.',
    source: 'apps/web/src/components/lab/practice/custom-hooks-demo.tsx',
    code: 'const a = useCounter(0);\nconst b = useCounter(10);\n// a.increase() chỉ thay a.count.',
    exercise: 'Tăng A hai lần, tăng B một lần. Reset A rồi remount cả hai.',
    check: 'Reset A không đổi B; remount đưa A về 0, B về 10.',
  },
  {
    slug: 'async-await', title: 'Async / Await & Parallel Work', group: 'React',
    description: 'So sánh thời gian hai tác vụ timer giả lập chạy tuần tự và song song.',
    why: 'await tạm dừng hàm async, không chặn UI. Hai tác vụ độc lập có thể bắt đầu cùng lúc; cleanup và guard bảo vệ state sau unmount.',
    source: 'apps/web/src/components/lab/practice/async-await-demo.tsx',
    code: 'const a = await taskA();\nconst b = await taskB();\n// Hoặc bắt đầu cả hai:\nconst values = await Promise.all([taskA(), taskB()]);',
    exercise: 'Chạy từng chế độ; chạy lại rồi ẩn runner trước khi hoàn thành.',
    check: 'Tuần tự khoảng 1100 ms, song song khoảng 700 ms. Mount lại có runner mới, không có kết quả cũ.',
  },
  {
    slug: 'http-status', title: 'HTTP Status & Response Body', group: 'Full-stack',
    description: 'Gọi GET thật và đọc status/body của 200, 404, 503.',
    why: 'HTTP lỗi vẫn là response. fetch không tự reject vì status 404 hoặc 503; lỗi mạng khác với lỗi HTTP.',
    source: 'apps/web/src/components/lab/practice/http-status-demo.tsx',
    code: "const response = await fetch('/api/lab/notes/missing');\nconst body = await response.text();\nconsole.log(response.status, response.ok, body);",
    exercise: 'Bấm ba nút GET, đối chiếu lịch sử response và Network trong DevTools.',
    check: 'Khi API chạy, ba endpoint trả 200/404/503 và body thật. Không có mutation hoặc URL tùy ý.',
  },
  {
    slug: 'error-boundary', title: 'Error Boundary & Recovery', group: 'React',
    description: 'Bắt lỗi render bằng class boundary và phục hồi cây con.',
    why: 'Boundary giữ phần UI bên ngoài hoạt động khi con lỗi render. Reset cần xóa nguyên nhân lỗi và trạng thái fallback.',
    source: 'apps/web/src/components/lab/practice/error-boundary-demo.tsx',
    code: 'static getDerivedStateFromError() { return { failed: true }; }\n// Handler đổi state; con throw trong render.\n<RenderBoundary key={generation} onReset={reset}>…</RenderBoundary>',
    exercise: 'Gây lỗi, bấm bộ đếm ngoài boundary, rồi reset để xem preview trở lại.',
    check: 'Fallback thay riêng preview; reset không lặp lỗi. Boundary không bắt throw từ event handler hoặc Promise.',
  },
  {
    slug: 'testing', title: 'Testing & Deterministic Assertions', group: 'React',
    description: 'Chạy assertions thật trên hàm thuần, đọc PASS/FAIL và thử expectation sai.',
    why: 'Case có tên, input và expected rõ ràng giúp phát hiện regression. Một số unit test không chứng minh toàn bộ hệ thống đúng.',
    source: 'apps/web/src/components/lab/practice/testing-demo.tsx · testing-functions.ts',
    code: "expect(sum(2, 3)).toBe(5);\nexpect(isValidName('   ')).toBe(false);",
    exercise: 'Chạy bộ case, đổi expected sum thành 6 rồi chạy lại. Thử tên có khoảng trắng.',
    check: 'Case sum(2, 3) chuyển FAIL với actual 5/expected 6; các case validation vẫn PASS.',
  },
];
