import type { Lesson } from './lessons';
import type { Example } from './lesson-examples';

export const structureLesson: Lesson = {
  slug: 'structure',
  title: 'Cấu trúc Next.js + NestJS',
  group: 'Full-stack',
  description: 'Bắt đầu từ đâu: cấu trúc frontend/backend và cách một request đi qua ứng dụng.',
  why: 'Biết nơi đặt code trước khi học hook hoặc thư viện. Next App Router tạo trang theo file; Nest đăng ký API qua module/controller. HTTP nối hai ứng dụng; workspace chỉ gom cách quản lý code và dependency.',
  source: 'apps/web/src/components/lab/app-structure-demo.tsx · apps/api/src/main.ts · apps/api/src/app.module.ts',
  code: 'apps/web/src/app/page.tsx → Trang web\napps/api/src/main.ts → Khởi động API\nController → Service → Repository',
  exercise: 'Chọn page.tsx, layout.tsx, main.ts rồi controller trong bảng. Tự chỉ ra nơi sửa tiêu đề trang, nơi thêm endpoint và nơi lưu dữ liệu.',
  check: 'page tạo route; layout giữ khung; component ghép UI; controller nhận HTTP; service giữ quy tắc; repository giữ dữ liệu. Folder features là lựa chọn tổ chức, không phải Next bắt buộc.',
};

export const structureExamples: Example[] = [
  {
    title: '1. Một trang Next.js tối thiểu',
    code: `// src/app/hello/page.tsx → /hello
export default function HelloPage() {
  return <h1>Xin chào</h1>;
}
// Được bọc bởi app/layout.tsx qua children.`,
    explanation: 'Next tự phát hiện file đặc biệt page.tsx. Component bình thường vẫn phải import. Không cần API backend chỉ để hiển thị một tiêu đề tĩnh.',
  },
  {
    title: '2. Một API NestJS tối thiểu',
    code: `// Controller phải được đăng ký trong một @Module.
@Controller('hello')
export class HelloController {
  @Get() getHello() { return { message: 'Xin chào' }; }
}
// GET /hello
// Ví dụ minh họa để tự thêm, không khẳng định endpoint đã tồn tại.`,
    explanation: 'Tên thư mục không tự tạo route Nest. @Controller định nghĩa prefix, @Get định nghĩa method/path; module nối controller vào ứng dụng.',
  },
  {
    title: '3. Hai ứng dụng nối bằng request HTTP',
    code: `// Browser gọi cùng origin với frontend:
const response = await fetch('/api/books');
if (!response.ok) throw new Error('HTTP ' + response.status);
const books = await response.json();

// Proxy chuyển request tới backend /books.
// Không import BooksService vào Client Component.`,
    explanation: 'Request gửi qua HTTP và response là JSON. Có kiểu TypeScript chung không làm dữ liệu tự đồng bộ giữa hai tiến trình.',
  },
];
