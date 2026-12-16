'use client';

import { useId, useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function NamedField({ title }: { title: string }) {
  // Một instance có id riêng, ổn định qua SSR/hydration; không dùng làm list key.
  const id = useId();
  return <div className="space-y-2"><label htmlFor={id}>{title}</label><Input id={id} aria-describedby={`${id}-hint`} /><p id={`${id}-hint`} className="text-sm text-muted-foreground">Label và hướng dẫn cùng nối tới đúng ô. ID: {id}</p></div>;
}

export function IdDemo() {
  return <div className="space-y-4"><NamedField title="Tên người học thứ nhất" /><NamedField title="Tên người học thứ hai" /></div>;
}

type EditorHandle = { focus: () => void; reset: () => void };
function LimitedEditor({ ref }: { ref: Ref<EditorHandle> }) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('Nội dung local');
  const id = useId();
  // React 19 nhận ref như prop; cha chỉ được focus/reset, không nhận cả DOM node.
  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    reset: () => { setValue(''); input.current?.focus(); },
  }), []);
  return <div className="space-y-2"><label htmlFor={id}>Nội dung trình soạn thảo</label><Input id={id} ref={input} value={value} onChange={event => setValue(event.target.value)} /><p>Nội dung: {value || '(trống)'}</p></div>;
}

export function ImperativeDemo() {
  const editor = useRef<EditorHandle>(null);
  return <div className="space-y-3"><LimitedEditor ref={editor} /><div className="flex flex-wrap gap-2"><Button onClick={() => editor.current?.focus()}>Tập trung ô nhập</Button><Button variant="outline" onClick={() => editor.current?.reset()}>Xóa và tập trung</Button></div></div>;
}
