'use client';
import { useState } from 'react';
import { AuthBoundary, useAuth, UserMenu } from '@/components/auth/auth-boundary';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
export function AuthDemo() { return <AuthBoundary><SessionDemo /></AuthBoundary>; }
function SessionDemo() {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return <div className="space-y-5"><UserMenu /><h2 className="font-semibold">Phiên hiện tại</h2><pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{JSON.stringify(user, null, 2)}</pre><Button disabled={busy} onClick={async () => { setBusy(true); try { const people = await api<unknown[]>('/staff'); setMessage(`HTTP 200: quyền owner hợp lệ, đọc được ${people.length} tài khoản.`); } catch (error) { setMessage(error instanceof Error ? error.message : 'Request thất bại'); } finally { setBusy(false); } }}>Thử API chỉ dành cho owner</Button><p role="status" className="text-sm text-muted-foreground">{message || 'Dùng Network để xem cookie gửi cùng request. Cookie HttpOnly không xuất hiện trong document.cookie.'}</p></div>;
}
