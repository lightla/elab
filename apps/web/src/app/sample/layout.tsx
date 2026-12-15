import Link from 'next/link';
import { AuthBoundary, UserMenu } from '@/components/auth/auth-boundary';
// Sample cố ý chờ phiên client; không hứa hẹn instant navigation cho cây bị auth gate ẩn.
export const instant = false;
export default function SampleLayout({ children }: { children: React.ReactNode }) {
  return <AuthBoundary><section className="mb-6 space-y-4 rounded-xl border bg-card p-4"><div className="flex flex-wrap justify-between gap-3"><p className="font-semibold">Sample / Cafe full-stack</p><UserMenu /></div><nav className="flex flex-wrap gap-3 text-sm">{[['Menu', 'menu'], ['Bàn', 'tables'], ['Order', 'orders'], ['Thanh toán', 'payments'], ['Nhân viên', 'staff'], ['Cấu hình', 'settings']].map(([name, path]) => <Link key={path} href={`/sample/${path}`} className="rounded-lg border px-3 py-2 hover:bg-muted">{name}</Link>)}</nav></section>{children}</AuthBoundary>;
}
