'use client';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

const topics = ['Component', 'Props', 'State', 'Reducer', 'Effect', 'Form', 'Query', 'NestJS', 'Guard'];
export function UrlStateDemo() { return <NuqsAdapter><UrlFilters /></NuqsAdapter>; }
function UrlFilters() {
  // q/page nằm trong URL để reload/share/back-forward giữ bộ lọc. Không lưu secret vào URL.
  const [filters, setFilters] = useQueryStates({ q: parseAsString.withDefault(''), page: parseAsInteger.withDefault(1) }, { history: 'push' });
  const filtered = topics.filter((topic) => topic.toLowerCase().includes(filters.q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / 3));
  const page = Math.max(1, Math.min(pages, filters.page));
  const visible = filtered.slice((page - 1) * 3, page * 3);
  return <div className="space-y-4"><h2 className="text-lg font-semibold">Bộ lọc có thể chia sẻ bằng URL</h2><label className="block text-sm">Tìm chủ đề<Input value={filters.q} onChange={(event) => void setFilters({ q: event.target.value, page: 1 }, { history: 'replace' })} className="mt-2" placeholder="Nhập state, form…" /></label><ul className="grid gap-2 sm:grid-cols-3">{visible.map((topic) => <li key={topic} className="rounded-lg border bg-background p-4 text-sm">{topic}</li>)}</ul>{!visible.length && <p>Không có kết quả.</p>}<div className="flex flex-wrap items-center gap-3"><Button variant="outline" disabled={page === 1} onClick={() => void setFilters({ page: page - 1 })}>Trước</Button><p role="status" className="text-sm">Trang {page}/{pages}</p><Button variant="outline" disabled={page === pages} onClick={() => void setFilters({ page: page + 1 })}>Sau</Button><Button variant="secondary" onClick={() => void setFilters({ q: null, page: null })}>Xóa bộ lọc</Button></div><p className="rounded-lg bg-background p-4 font-mono text-xs">q = {JSON.stringify(filters.q)} · page = {page}</p><LearningInfo title="nuqs giải quyết việc gì?" source="components/lab/url-state-demo.tsx"><p>useState mất bộ lọc khi reload. nuqs nối state với query string và parse kiểu number/string, không cần tự ghép URL. Tìm kiếm dùng replace để không tạo một entry lịch sử cho mỗi ký tự; nút phân trang dùng push để Back/Forward quay lại trang trước.</p><p>Demo chỉ lọc dữ liệu mẫu local, không gọi API. App thật đưa cùng filter vào query key và request; mật khẩu/token tuyệt đối không đưa vào URL.</p></LearningInfo></div>;
}
