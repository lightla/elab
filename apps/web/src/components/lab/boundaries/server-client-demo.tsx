import { InteractivePreview } from './server-client-preview';

// File này không có use client: shell thực sự ở phía Server Component.
export function ServerClientDemo() {
  const publicTopics = ['Props serializable', 'Client boundary', 'Event handler'];
  return <div className="space-y-4"><h2 className="text-lg font-semibold">Server shell + client island thật</h2><p className="text-sm leading-relaxed">Server Component tạo danh sách dữ liệu công khai rồi truyền xuống Client Component. Chỉ phần lọc bên dưới cần state và event. Đây là dữ liệu tĩnh, không phải request database.</p><InteractivePreview topics={publicTopics} /><p className="text-sm text-muted-foreground">use client tạo ranh giới module và dependency client, không có nghĩa không SSR. Không truyền secret xuống props; dữ liệu đó có thể xuất hiện trong payload HTML/RSC. Không truyền callback thường từ server sang client; Server Function là cơ chế riêng, cần kiểm tra quyền.</p><pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs"><code>{'server-client-demo.tsx (server)\n  → topics: string[]\n  → server-client-preview.tsx (use client)\n  → query state + onChange'}</code></pre></div>;
}
