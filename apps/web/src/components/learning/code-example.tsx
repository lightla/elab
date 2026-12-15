type CodeExampleProps = { title: string; code: string; explanation: string; source?: string };

// Server Component: code mẫu là văn bản, không cần state/effect hoặc thư viện editor nặng.
// React escape nội dung code, không dùng dangerouslySetInnerHTML để tô màu.
export function CodeExample({ title, code, explanation, source }: CodeExampleProps) {
  return <section className="min-w-0 rounded-xl border bg-card p-5">
    <h3 className="text-sm font-semibold text-primary">{title}</h3>
    <pre className="mt-4 overflow-x-auto rounded-lg border bg-background p-4 text-xs leading-7 text-foreground" tabIndex={0} aria-label={`Code ví dụ: ${title}`}><code>{code}</code></pre>
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{explanation}</p>
    {source && <p className="mt-3 break-words font-mono text-xs text-muted-foreground">Đọc bản đầy đủ: {source}</p>}
  </section>;
}
