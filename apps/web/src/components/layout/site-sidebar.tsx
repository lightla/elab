'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Compass, FlaskConical, Layers3, Search, Sparkles, Hammer } from 'lucide-react';

export function SiteSidebar() {
  const pathname = usePathname();
  const mainLinks = [
    { href: '/', title: 'Tổng quan 4 bước', icon: Compass },
    { href: '/#web-steps', title: 'Thử nghiệm từng bước', icon: FlaskConical },
    { href: '/libraries', title: 'Thư viện & Backend', icon: BookOpen },
    { href: '/studio', title: 'Project Studio', icon: Sparkles },
    { href: '/build', title: 'Build theo bước', icon: Hammer },
    { href: '/#knowledge-map', title: 'Mục lục 52 bài', icon: Layers3 },
  ];
  const referenceLinks = [
    { href: '/react-guide', title: 'React & Hooks' },
    { href: '/workflows', title: 'Workflow nâng cao' },
    { href: '/stack', title: 'Lựa chọn công nghệ' },
    { href: '/libraries', title: 'Thư viện' },
    { href: '/sample', title: 'Sample app' },
  ];

  return (
    <aside className="w-full shrink-0 border-b bg-card p-3 md:w-64 md:border-b-0 md:border-r md:p-5">
      <p className="mb-3 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <BookOpen size={15} /> Moka Workspace
      </p>
      <nav aria-label="Điều hướng chính" className="space-y-1">
        {mainLinks.map(({ href, title, icon: Icon }) => {
          const isHome = href === '/';
          const active = isHome ? pathname === '/' : !href.includes('#') && pathname.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={active && isHome ? 'page' : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? 'bg-primary font-medium text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
              <Icon size={16} /> {title}
            </Link>
          );
        })}
      </nav>
      <details className="mt-3 rounded-lg border border-border/70 p-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold">
          <Search size={15} className="text-muted-foreground" /> Tra cứu & đào sâu
        </summary>
        <nav aria-label="Tài liệu tra cứu" className="mt-2 space-y-1">
          {referenceLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return <Link key={link.href} href={link.href} aria-current={active ? 'page' : undefined}
              className={`block rounded-md px-3 py-2 text-sm ${active ? 'bg-muted font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              {link.title}
            </Link>;
          })}
        </nav>
      </details>
      <p className="mt-4 hidden px-2 text-xs leading-relaxed text-muted-foreground md:block">Chọn mục tiêu → làm từng bước → kiểm tra kết quả → học tiếp khi cần.</p>
    </aside>
  );
}
