'use client';
import { Activity, useEffect, useId, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';
import { safeHttpUrl } from './security-policy';

const subscribeHydration = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

export function HydrationDemo() {
  // Snapshot server và hydration ban đầu cùng false; sau hydration React đọc true.
  // Không gọi window/Date/random trong render để tạo HTML khác nhau.
  const hydrated = useSyncExternalStore(subscribeHydration, browserSnapshot, serverSnapshot);
  const [clickedAt, setClickedAt] = useState('Chưa đọc giờ trình duyệt');
  return <div className="space-y-4"><h2 className="text-lg font-semibold">HTML ban đầu phải nhất quán</h2><p>Snapshot server: nội dung xác định trước, không phụ thuộc browser.</p><p role="status">{hydrated ? 'Đã hydrate ở browser' : 'HTML server / hydration ban đầu'}</p><Button onClick={() => setClickedAt(new Date().toLocaleTimeString('vi-VN'))}>Đọc giờ trong handler</Button><p>{clickedAt}</p><LearningInfo title="SSR không chạy effect hay event handler" source="components/lab/boundaries/browser-boundaries-demo.tsx"><p>Hydration gắn React với HTML server. Dùng browser API trong handler là đúng thời điểm; useSyncExternalStore ở đây minh họa cặp snapshot đồng nhất, không có nghĩa mọi component đều cần hook này.</p><p>Demo không chủ động gây hydration mismatch để phá trang. Các nguyên nhân hay gặp: thời gian/random khác nhau trong render, HTML lồng sai và đọc localStorage ngay trong render server.</p></LearningInfo></div>;
}

function StatefulPanel({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTicks(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return <section className="rounded-lg border p-4"><h3 className="font-semibold">{name}</h3><Button className="mt-3" onClick={() => setCount(value => value + 1)}>Tăng {name}: {count}</Button><p className="mt-3 text-sm">Tick effect: {ticks}</p></section>;
}

export function ActivityDemo() {
  const [visible, setVisible] = useState(true);
  return <div className="space-y-4"><h2 className="text-lg font-semibold">Ẩn giữ state hay unmount mất state?</h2><Button onClick={() => setVisible(value => !value)}>{visible ? 'Ẩn hai panel' : 'Hiện hai panel'}</Button><p role="status">{visible ? 'Hai panel đang hiện' : 'Đã ẩn. Chờ vài giây rồi mở lại để xem tick và state.'}</p><div className="grid gap-4 lg:grid-cols-2"><Activity mode={visible ? 'visible' : 'hidden'}><StatefulPanel name="Activity" /></Activity>{visible && <StatefulPanel name="Conditional" />}</div><LearningInfo title="Activity không chỉ là display none" source="components/lab/boundaries/browser-boundaries-demo.tsx"><p>Activity giữ state và DOM nhưng dọn effect khi ẩn. Khi hiện, effect được tạo lại; tick tiếp từ state cũ thay vì chạy ngầm. Conditional render unmount nên state khởi tạo lại.</p><p>Trong dev Strict Mode có thể setup/cleanup thêm; không suy số lần render chính xác từ số lần log.</p></LearningInfo></div>;
}

export function FrontendSecurityDemo() {
  const id = useId();
  const [text, setText] = useState('<img src=x onerror=alert(1)>');
  const [url, setUrl] = useState('javascript:alert(1)');
  const safe = safeHttpUrl(url);
  return <div className="space-y-4"><h2 className="text-lg font-semibold">Dữ liệu người dùng không phải mã để chạy</h2><label className="block text-sm" htmlFor={`${id}-text`}>Nội dung không tin cậy</label><Input id={`${id}-text`} value={text} onChange={event => setText(event.target.value)} /><div className="break-all rounded-lg border bg-background p-4" aria-label="Nội dung được escape">{text}</div><label className="block text-sm" htmlFor={`${id}-url`}>URL cần kiểm tra</label><Input id={`${id}-url`} value={url} onChange={event => setUrl(event.target.value)} /><p role="status" className="break-all">{safe ? `Đúng protocol demo: ${safe}` : 'Bị chặn: cần URL http(s) tuyệt đối, không có credential.'}</p><p className="text-sm text-muted-foreground">Không tạo link điều hướng và không thực thi payload. Cho phép protocol không chứng minh host đáng tin; production cần policy/allowlist phù hợp nghiệp vụ.</p><LearningInfo title="React escape không thay toàn bộ bảo mật" source="components/lab/boundaries/browser-boundaries-demo.tsx"><p>JSX hiển thị chuỗi thành text. dangerouslySetInnerHTML cần quy trình sanitize tin cậy; không dùng regex tự chế thay sanitizer. React không tự kiểm tra mọi URL/nghiệp vụ.</p><p>Client validation/ẩn nút không thay authorization server. Không đặt AWS secret trong NEXT_PUBLIC_*, không dùng localStorage cho dữ liệu nhạy cảm của bài học; CORS cũng không phải cơ chế phân quyền.</p></LearningInfo></div>;
}
