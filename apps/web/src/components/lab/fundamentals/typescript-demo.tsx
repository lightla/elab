'use client';

import { useId, useState } from 'react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type Profile = { name: string };
type Result = { status: 'idle' } | { status: 'success'; profile: Profile } | { status: 'error'; message: string };

// JSON là dữ liệu ngoài: kiểm tra thật trước khi cho phép đọc name.
function isProfile(value: unknown): value is Profile {
  return typeof value === 'object' && value !== null && 'name' in value
    && typeof value.name === 'string' && value.name.trim().length > 0;
}

export function TypescriptDemo() {
  const id = useId();
  const [json, setJson] = useState('{"name":"Lan"}');
  const [result, setResult] = useState<Result>({ status: 'idle' });
  function validate() {
    try {
      const value: unknown = JSON.parse(json);
      setResult(isProfile(value)
        ? { status: 'success', profile: value }
        : { status: 'error', message: 'Cần object có name là chuỗi không rỗng.' });
    } catch {
      setResult({ status: 'error', message: 'JSON chưa đúng cú pháp.' });
    }
  }
  return <section aria-label="Demo TypeScript" className="space-y-4">
    <Field id={id} label="JSON đầu vào"><Input id={id} value={json} onChange={event => setJson(event.target.value)} /></Field>
    <div className="flex flex-wrap gap-2">
      <Button onClick={validate}>Kiểm tra JSON</Button>
      <Button variant="outline" onClick={() => setJson('{"name":42}')}>Mẫu sai kiểu</Button>
      <Button variant="outline" onClick={() => { setJson('{"name":"Lan"}'); setResult({ status: 'idle' }); }}>Đặt lại</Button>
    </div>
    {/* Nhánh status thu hẹp union; không thể đọc profile trong nhánh error. */}
    <p role="status" className="rounded-xl bg-muted p-4">{result.status === 'success' ? `success: Xin chào ${result.profile.name}` : result.status === 'error' ? `error: ${result.message}` : 'idle: Chưa kiểm tra.'}</p>
    <p className="text-sm text-muted-foreground">Kết quả thuộc lần kiểm tra gần nhất. Sửa JSON rồi bấm kiểm tra lại.</p>
    <LearningInfo title="Union và unknown" source="apps/web/src/components/lab/fundamentals/typescript-demo.tsx">
      <p>TypeScript kiểm tra kiểu khi phát triển, không xác thực JSON lúc chạy. isProfile là JavaScript kiểm tra runtime. status giúp compiler biết mỗi nhánh có trường nào; union tránh trạng thái success thiếu profile.</p>
    </LearningInfo>
  </section>;
}
