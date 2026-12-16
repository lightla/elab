import { Info } from 'lucide-react';

type LearningInfoProps = {
  title: string;
  children: React.ReactNode;
  source?: string; // Retained as internal metadata; file paths are not shown in learning UI.
};

// details/summary có sẵn đóng/mở và bàn phím trong HTML.
// Không cần useState/useEffect chỉ để mở một đoạn giải thích tĩnh.
export function LearningInfo({ title, children }: LearningInfoProps) {
  return (
    <details className="my-4 rounded-xl border border-border bg-muted/60 p-4 text-sm">
      <summary className="flex cursor-pointer items-center gap-2 rounded font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-4">
        <Info size={17} aria-hidden="true" />
        <span>{title} · Cách hoạt động</span>
      </summary>
      <div className="mt-3 space-y-3 leading-relaxed text-foreground">
        {children}
      </div>
    </details>
  );
}
