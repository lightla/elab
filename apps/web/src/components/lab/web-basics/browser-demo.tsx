'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function EventLoopDemo() {
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  // Ref khóa ngay trong event, trước khi disabled được commit. Không truy cập ref khi render.
  const active = useRef<{ cancel: () => void } | null>(null);
  useEffect(() => {
    // Cleanup hủy task và vô hiệu microtask (microtask không có API hủy).
    return () => { active.current?.cancel(); active.current = null; };
  }, []);
  function run() {
    if (active.current) return;
    let cancelled = false;
    const output = ['1. Đồng bộ: bắt đầu'];
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      output.push('4. Task: setTimeout(0)');
      setLines([...output]);
      setRunning(false);
      active.current = null;
    }, 0);
    active.current = { cancel: () => { cancelled = true; window.clearTimeout(timer); } };
    setRunning(true);
    queueMicrotask(() => {
      if (cancelled) return;
      output.push('3. Microtask: queueMicrotask');
      setLines([...output]);
    });
    output.push('2. Đồng bộ: kết thúc handler');
    setLines([...output]);
  }
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <Button disabled={running} onClick={run}>Chạy thứ tự event loop</Button>
      <Button variant="outline" onClick={() => { active.current?.cancel(); active.current = null; setRunning(false); setLines([]); }}>Hủy và xóa log</Button>
    </div>
    <ol className="space-y-1 rounded bg-muted p-3" aria-label="Log thứ tự thực thi">{lines.map(line => <li key={line}>{line}</li>)}</ol>
    <p role="status">{running ? 'Đang chạy, khóa lần chạy mới.' : 'Sẵn sàng chạy.'}</p>
    <p>Đây là thứ tự thực thi callback thật. React có thể batch cập nhật nên không đảm bảo thấy từng dòng xuất hiện riêng. setTimeout(0) không cam kết chạy ngay hoặc trước lần paint.</p>
  </div>;
}

const STORAGE_KEY = 'moka:lab:web-basics:note:v1';

export function BrowserStorageDemo() {
  const id = useId();
  // Giá trị đầu giống server/client; chỉ đọc storage sau hành động để tránh hydration lệch.
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('Chưa đọc localStorage.');
  function operate(action: 'load' | 'save' | 'remove') {
    try {
      if (action === 'load') {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored !== null && stored.length > 240) throw new Error('Dữ liệu demo vượt giới hạn 240 ký tự.');
        setNote(stored ?? '');
        setStatus(stored === null ? 'Chưa có ghi chú tại key demo.' : 'Đã tải ghi chú từ key demo.');
      } else if (action === 'save') {
        window.localStorage.setItem(STORAGE_KEY, note);
        setStatus('Đã lưu ghi chú local; không gửi server.');
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
        setNote('');
        setStatus('Đã xóa riêng key demo.');
      }
    } catch (error) {
      setStatus(`Không thể thao tác storage: ${error instanceof Error ? error.message : 'Lỗi trình duyệt'}`);
    }
  }
  return <div className="space-y-3">
    <label className="block" htmlFor={id}>Ghi chú thử nghiệm, tối đa 240 ký tự</label>
    <Input id={id} value={note} maxLength={240} onChange={event => setNote(event.target.value)} aria-describedby={`${id}-help`} />
    <p id={`${id}-help`}>Chỉ dùng key <code className="break-all">{STORAGE_KEY}</code>. Không nhập token, mật khẩu hoặc dữ liệu riêng tư; JavaScript cùng origin có thể đọc localStorage.</p>
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => operate('load')}>Tải ghi chú demo</Button>
      <Button onClick={() => operate('save')}>Lưu ghi chú demo</Button>
      <Button variant="outline" onClick={() => operate('remove')}>Xóa key demo</Button>
    </div>
    <p role="status">{status}</p>
    <p>localStorage lưu chuỗi theo origin qua reload; sessionStorage thuộc phiên tab. Browser có thể từ chối lưu hoặc hết quota; demo bắt lỗi. Không tự đồng bộ thay đổi giữa các tab.</p>
  </div>;
}
