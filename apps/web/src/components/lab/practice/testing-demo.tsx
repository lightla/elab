'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LearningInfo } from '@/components/learning/learning-info';
import { isValidName, sum } from './testing-functions';

export function TestingDemo() {
  const [wrongExpectation, setWrongExpectation] = useState(false);
  const [name, setName] = useState('Moka');
  const [results, setResults] = useState<{ name: string; actual: number | boolean; expected: number | boolean }[] | null>(null);
  function run() {
    // Chạy hàm thật; cố ý đổi expectation để thấy một assertion fail có tên rõ ràng.
    setResults([
      { name: 'sum(2, 3)', actual: sum(2, 3), expected: wrongExpectation ? 6 : 5 },
      { name: 'sum(-2, 2)', actual: sum(-2, 2), expected: 0 },
      { name: 'Tên chỉ có khoảng trắng bị từ chối', actual: isValidName('   '), expected: false },
      { name: 'Một ký tự sau trim bị từ chối', actual: isValidName(' a '), expected: false },
      { name: 'Hai ký tự hợp lệ', actual: isValidName(' ab '), expected: true },
    ]);
  }
  return <div className="space-y-4">
    <label className="block space-y-2" htmlFor="practice-name"><span>Thử hàm validation (trim, tối thiểu 2 ký tự)</span><Input id="practice-name" value={name} onChange={event => setName(event.target.value)} /></label>
    <p role="status">isValidName(input) = {String(isValidName(name))}</p>
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { setWrongExpectation(v => !v); setResults(null); }}>Expectation sum(2, 3): {wrongExpectation ? 6 : 5}</Button><Button onClick={run}>Chạy assertions</Button></div>
    <div aria-live="polite">{results && <><p>{results.filter(test => Object.is(test.actual, test.expected)).length}/{results.length} PASS</p><ul className="space-y-2">{results.map(test => <li key={test.name} className="rounded-lg border border-border bg-card p-3">{Object.is(test.actual, test.expected) ? 'PASS' : 'FAIL'} · {test.name} · actual: {String(test.actual)} · expected: {String(test.expected)}</li>)}</ul></>}</div>
    <LearningInfo title="Assertion kiểm tra điều gì?" source="components/lab/practice/testing-functions.ts · testing-demo.tsx">
      <p>Đổi expectation sang 6 rồi chạy: sum vẫn trả 5 nên case đó FAIL. Tên input tương tác chỉ thăm dò hàm; bộ case cố định không đổi theo input.</p>
      <p>Đây là assertions trực tiếp trong browser, không phải Vitest runner. Ví dụ bên dưới chạy bằng Vitest khi có dev dependency. Các case này chỉ kiểm tra hai hàm thuần, không chứng minh UI, API hoặc toàn app đúng.</p>
    </LearningInfo>
  </div>;
}
