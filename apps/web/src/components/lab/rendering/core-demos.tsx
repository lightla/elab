'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function RenderCycleDemo() {
  const [name, setName] = useState('Lan');
  const [version, setVersion] = useState(0);
  // WHY: UI là phép chiếu thuần từ state, không đếm render bằng ref.
  const greeting = `Xin chào ${name.trim() || 'bạn'}`;
  return <div className="space-y-3"><label>Tên hiển thị<Input value={name} onChange={e => setName(e.target.value)} /></label><Button onClick={() => setVersion(n => n + 1)}>Yêu cầu cập nhật khác ({version})</Button><p>{greeting}</p><p>Event → yêu cầu render → tính JSX → commit phần DOM cần đổi. Nút trên đổi số nhưng lời chào giữ nguyên; đây không phải bộ đếm render hay benchmark.</p></div>;
}

export function StateSnapshotsDemo() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('Chưa chụp snapshot');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // WHY: timer thuộc tài nguyên ngoài React, hủy khi unmount để callback không đến muộn.
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  function capture() {
    if (timer.current !== null) clearTimeout(timer.current);
    setMessage(`Đã hẹn snapshot ${count}; hãy tăng số trong 1 giây`);
    timer.current = setTimeout(() => setMessage(`Closure đã giữ snapshot ${count}`), 1000);
  }
  return <div className="space-y-3"><p>Số hiện tại: {count}</p><Button onClick={() => setCount(n => n + 1)}>Tăng số</Button><Button onClick={capture}>Chụp snapshot trễ</Button><p role="status">{message}</p><p>Callback giữ state của lần render tạo handler; updater n =&gt; n + 1 nhận state đang chờ cập nhật.</p></div>;
}

const rooms = new EventTarget();
function RoomSubscription({ room }: { room: string }) {
  const [messages, setMessages] = useState<string[]>([]);
  // WHY: room là dependency thật; handler chỉ tồn tại trong effect nên không có object/function mới làm reconnect.
  useEffect(() => {
    const receive = () => setMessages(items => [...items.slice(-4), `Nhận ở phòng ${room}`]);
    rooms.addEventListener(room, receive);
    // WHY: gỡ đúng listener cũ trước khi đổi phòng hoặc unmount, kể cả Strict Mode.
    return () => rooms.removeEventListener(room, receive);
  }, [room]);
  return <><Button onClick={() => rooms.dispatchEvent(new Event(room))}>Phát tin local vào phòng {room}</Button><ul aria-label="Tin đã nhận">{messages.map((message, index) => <li key={index}>{message}</li>)}</ul></>;
}
export function EffectDependenciesDemo() {
  const [room, setRoom] = useState('React');
  const [note, setNote] = useState('');
  return <div className="space-y-3"><Button onClick={() => setRoom(r => r === 'React' ? 'Next' : 'React')}>Đổi phòng (hiện tại {room})</Button><label>Ghi chú không phải dependency<Input value={note} onChange={e => setNote(e.target.value)} /></label><RoomSubscription room={room} /><p>EventTarget local mô phỏng subscription. Gõ ghi chú không nối lại listener; đổi phòng dọn listener cũ. Danh sách giữ lịch sử của cả hai phòng.</p></div>;
}

const MemoList = memo(function MemoList({ items, onChoose }: { items: string[]; onChoose: (item: string) => void }) {
  return <ul>{items.map(item => <li key={item}><Button onClick={() => onChoose(item)}>{item}</Button></li>)}</ul>;
});
const topics = ['React', 'Next.js', 'NestJS'];
export function MemoizationDemo() {
  const [query, setQuery] = useState('');
  const [other, setOther] = useState(0);
  const [chosen, setChosen] = useState('Chưa chọn');
  // WHY: giữ identity của array và callback cho props của component memo; không phải điều kiện logic đúng.
  const items = useMemo(() => topics.filter(t => t.toLowerCase().includes(query.toLowerCase())), [query]);
  const choose = useCallback((item: string) => setChosen(item), []);
  return <div className="space-y-3"><label>Lọc chủ đề<Input value={query} onChange={e => setQuery(e.target.value)} /></label><Button onClick={() => setOther(n => n + 1)}>Đổi state cha khác ({other})</Button><MemoList items={items} onChoose={choose} /><p role="status">Đã chọn: {chosen}</p><p>memo có thể bỏ qua render khi props không đổi. useMemo/useCallback là tối ưu, không bảo đảm ngữ nghĩa hay số lần render. React Compiler khi bật có thể tự memo hóa; dùng Profiler để đo trước khi tối ưu.</p></div>;
}
