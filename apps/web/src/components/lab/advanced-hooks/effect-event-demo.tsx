'use client';

import { useEffect, useEffectEvent, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function Clock({ label, interval }: { label: string; interval: number }) {
  const [last, setLast] = useState('Chưa có nhịp');
  const [ticks, setTicks] = useState(0);
  const onTick = useEffectEvent(() => {
    // Đọc label mới nhất mà không khởi động lại timer khi người học nhập chữ.
    setLast(label || '(nhãn trống)');
    setTicks(value => value + 1);
  });
  useEffect(() => {
    const timer = setInterval(() => onTick(), interval);
    // interval là dependency thật; label chỉ được đọc trong Effect Event.
    // Cleanup ngăn timer cũ chạy sau đổi chu kỳ hoặc unmount.
    return () => clearInterval(timer);
  }, [interval]);
  return <p role="status">Nhịp {ticks}: {last} · Chu kỳ {interval} ms</p>;
}
export function EffectEventDemo() {
  const id = useId();
  const [label, setLabel] = useState('Đang học');
  const [interval, setIntervalValue] = useState(1000);
  const [running, setRunning] = useState(true);
  return <div className="space-y-3"><label htmlFor={id}>Nhãn cho nhịp kế tiếp</label><Input id={id} value={label} onChange={event => setLabel(event.target.value)} /><div className="flex flex-wrap gap-2"><Button onClick={() => setRunning(value => !value)}>{running ? 'Dừng đồng hồ' : 'Chạy đồng hồ'}</Button><Button variant="outline" onClick={() => setIntervalValue(value => value === 1000 ? 2000 : 1000)}>Đổi chu kỳ đồng hồ</Button></div>{running && <Clock label={label} interval={interval} />}</div>;
}
