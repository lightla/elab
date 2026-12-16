'use client';

import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import styles from './preview.module.css';

export function CssLayoutDemo() {
  const id = useId();
  // State biểu diễn control; kích thước còn lại tính trực tiếp, không cần effect.
  const [padding, setPadding] = useState(12);
  const [gap, setGap] = useState(12);
  const [grid, setGrid] = useState(false);
  const [borderBox, setBorderBox] = useState(true);
  return <div className="space-y-4">
    <label className="block" htmlFor={`${id}-padding`}>Padding: {padding}px</label>
    <Input id={`${id}-padding`} type="range" min={0} max={24} value={padding} onChange={event => setPadding(Number(event.target.value))} />
    <label className="block" htmlFor={`${id}-gap`}>Khoảng cách phần tử: {gap}px</label>
    <Input id={`${id}-gap`} type="range" min={0} max={32} value={gap} onChange={event => setGap(Number(event.target.value))} />
    <label className="flex gap-2"><input type="checkbox" checked={grid} onChange={event => setGrid(event.target.checked)} />Dùng Grid hai cột (tắt: Flex có wrap)</label>
    <label className="flex gap-2"><input type="checkbox" checked={borderBox} onChange={event => setBorderBox(event.target.checked)} />Dùng border-box (tắt: content-box)</label>
    <div className="overflow-x-auto rounded border border-border bg-muted p-3">
      <div className="border-2 border-primary bg-card text-foreground" style={{ width: 200, padding, boxSizing: borderBox ? 'border-box' : 'content-box' }}>width: 200px; border: 2px</div>
    </div>
    <p>Tổng chiều rộng border box: {borderBox ? 200 : 200 + 2 * padding + 4}px. Margin nằm ngoài border, không được border-box gộp vào width.</p>
    <div className="rounded border border-border bg-muted p-3" style={{ display: grid ? 'grid' : 'flex', flexWrap: 'wrap', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap }}>
      {['HTML', 'CSS', 'JavaScript'].map(item => <div key={item} className="min-w-0 rounded bg-secondary p-3 text-secondary-foreground" style={{ flex: '1 1 120px' }}>{item}</div>)}
    </div>
  </div>;
}

export function ResponsiveCssDemo() {
  const id = useId();
  const [width, setWidth] = useState(320);
  return <div className="space-y-4">
    <label className="block" htmlFor={id}>Chiều rộng container yêu cầu: {width}px</label>
    <Input id={id} type="range" min={240} max={760} step={10} value={width} onChange={event => setWidth(Number(event.target.value))} />
    <p>Container bị giới hạn bởi vùng chứa thực tế. CSS đổi một → hai cột khi container đạt 480px; đây không phải viewport thiết bị giả.</p>
    <div className={styles.container} style={{ width, maxWidth: '100%' }}>
      <div className={styles.cards}>{['Nội dung chính', 'Nội dung bổ sung'].map(text => <article className="min-w-0 rounded border border-border bg-card p-4 text-foreground" key={text}><h3>{text}</h3><p className="break-words">Co giãn trong container thật, không kiểm tra window.innerWidth.</p></article>)}</div>
    </div>
  </div>;
}
