import Link from 'next/link';
import { FlaskConical } from 'lucide-react';

// Header là vùng dùng chung ở phía trên trang.
export function SiteHeader() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground">
          <FlaskConical className="text-primary" size={24} aria-hidden="true" /> Moka
        </Link>
        <span className="text-sm text-muted-foreground">Next.js + NestJS · Học bằng thực hành</span>
      </div>
    </header>
  );
}
