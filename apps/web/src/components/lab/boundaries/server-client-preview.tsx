'use client';
import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
export function InteractivePreview({ topics }: { topics: string[] }) {
  const [query, setQuery] = useState('');
  const id = useId();
  const filtered = topics.filter(topic => topic.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="rounded-lg border bg-background p-4"><label htmlFor={id} className="text-sm font-medium">Lọc dữ liệu server truyền xuống</label><Input id={id} className="mt-2" value={query} onChange={event => setQuery(event.target.value)} /><p role="status" className="mt-3 text-sm">{filtered.length} chủ đề</p><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{filtered.map(topic => <li key={topic}>{topic}</li>)}</ul></section>;
}
