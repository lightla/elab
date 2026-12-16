'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

function Modal({ opener, onClose }: { opener: HTMLButtonElement; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  // WHY: showModal đồng bộ native dialog sau commit; browser quản lý modal/inert/Escape.
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    close.current?.focus();
    return () => { node?.close(); opener.focus(); };
  }, [opener]);
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="rendering-dialog-title" className="m-auto max-w-md rounded-xl border border-border bg-card p-6 text-foreground backdrop:bg-foreground/30"><h3 id="rendering-dialog-title">Nội dung qua portal</h3><p>DOM ở body, nhưng context và event vẫn theo cây React. Tab ở trong modal; Escape đóng, focus về nút mở.</p><Button ref={close} onClick={onClose}>Đóng hộp thoại</Button></dialog>;
}
export function PortalsDemo() {
  const [target, setTarget] = useState<{ body: HTMLElement; opener: HTMLButtonElement } | null>(null);
  return <div className="space-y-3"><Button onClick={event => {
    // WHY: đọc DOM trong event, lưu target ổn định; render không đọc document hoặc ref.current.
    const opener = event.currentTarget;
    setTarget({ body: opener.ownerDocument.body, opener });
  }}>Mở hộp thoại portal</Button>{target && createPortal(<Modal opener={target.opener} onClose={() => setTarget(null)} />, target.body)}<p>Portal chỉ đổi vị trí DOM; native dialog mới cung cấp hành vi modal và quản lý focus.</p></div>;
}
