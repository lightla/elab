'use client';

import { LearningInfo } from '@/components/learning/learning-info';
import { ActionDemo, OptimisticDemo } from './action-demos';
import { EffectEventDemo } from './effect-event-demo';
import { ExternalStoreDemo } from './external-store-demo';
import { IdDemo, ImperativeDemo } from './identity-demos';
import { LayoutDemo } from './layout-demo';

const demos = {
  'use-id': IdDemo,
  'layout-effect': LayoutDemo,
  'imperative-handle': ImperativeDemo,
  'external-store': ExternalStoreDemo,
  'action-state': ActionDemo,
  'optimistic-ui': OptimisticDemo,
  'form-status': () => <ActionDemo statusButton />,
  'effect-event': EffectEventDemo,
};
const explanations: Record<string, string> = {
  'use-id': 'useId nối label/aria cho từng instance, không tạo key dữ liệu. Bấm label để kiểm tra focus đúng ô.',
  'layout-effect': 'useLayoutEffect chặn paint để đo DOM. Demo chỉ mount sau click, ghi kết quả vào output riêng và dọn listener resize. Đa số đồng bộ thông thường dùng useEffect.',
  'imperative-handle': 'ref là prop trong React 19. Handle chỉ công khai focus/reset; dữ liệu vẫn quản lý bằng state. Không đọc ref trong render.',
  'external-store': 'Hai subscriber đọc snapshot số ổn định. Store được tạo riêng cho instance; getServerSnapshot cố định 0 để SSR/hydration đồng nhất. Cleanup subscription do React gọi.',
  'action-state': 'useActionState nhận previousState và FormData, theo dõi pending và kết quả. Lỗi server ở đây chỉ được mô phỏng local. Reset remount và hủy timer cũ.',
  'optimistic-ui': 'useOptimistic chạy trong form Action: hiển thị ngay, commit state gốc khi thành công, rollback khi thất bại. Reset/unmount dọn timer, không ghi state sau hủy.',
  'form-status': 'useFormStatus import từ react-dom, gọi ở StatusButton nằm dưới form. pending của form gần nhất khóa nút trong lúc Action local chờ.',
  'effect-event': 'Effect Event chỉ được gọi từ callback timer do effect đăng ký. Nó thấy label mới nhất; interval vẫn là dependency thật và đổi interval sẽ tạo lại timer. Dừng sẽ unmount và clearInterval.',
};

export function AdvancedHooksDemo({ slug }: { slug: string }) {
  const Demo = demos[slug as keyof typeof demos];
  if (!Demo) return null;
  return <section className="rounded-xl border border-border bg-card p-4 text-foreground"><Demo /><LearningInfo title="Hooks nâng cao" source={`components/lab/advanced-hooks/ · ${slug}`}><p>{explanations[slug]}</p></LearningInfo></section>;
}
