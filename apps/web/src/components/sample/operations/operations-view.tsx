'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-boundary';
import { LearningInfo } from '@/components/learning/learning-info';
import { money, statusNames, useOperations, type Order } from './use-operations';

const button = 'rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50';
const input = 'rounded-lg border bg-background px-3 py-2';
type Mode = 'tables' | 'orders' | 'payments';

export function OperationsView({ mode }: { mode: Mode }) {
  const { user } = useAuth();
  const { data, busy, error, phase, mutate, refresh } = useOperations();
  const [selected, setSelected] = useState('');
  const active = data.orders.filter((order) => !['paid', 'cancelled'].includes(order.status));
  const order = data.orders.find((row) => row.id === selected) ?? active[0];
  const title = { tables: 'Sơ đồ bàn', orders: 'Order & pha chế', payments: 'Thanh toán & hóa đơn' }[mode];
  if (mode === 'payments' && user.role === 'staff') return <p className="rounded-xl border bg-card p-6">Vai trò phục vụ không có quyền xem hoặc thu tiền hóa đơn.</p>;
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-primary">Vận hành quán</p><h1 className="mt-2 text-3xl font-semibold">{title}</h1></div><button disabled={busy} className="rounded-lg border px-4 py-2" onClick={refresh}>Làm mới</button></header>
    <LearningInfo title={title} source="components/sample/operations/use-operations.ts · apps/api/src/sample/operations/operations.service.ts">
      <p>useReducer quản lý loading → ready → saving/error cùng snapshot dữ liệu. Effect chỉ tải lần đầu; thao tác nhấn nút gọi handler. API là nguồn sự thật về trạng thái bàn, giá và tổng tiền.</p>
      <p>Mỗi bàn chỉ có một order đang hoạt động. Order đi từ gọi món → pha chế → phục vụ → thanh toán. Giá món được chụp lúc gọi; thay giá menu không đổi hóa đơn cũ. Thanh toán chỉ ghi một lần và giải phóng bàn.</p>
      <p>Bản in-memory reset khi API khởi động lại. Nút làm mới đồng bộ thao tác từ cửa sổ khác; chưa dùng realtime.</p>
    </LearningInfo>
    {error && <div role="alert" className="rounded-lg border border-red-300 p-4 text-red-800">{error} <button className="underline" onClick={refresh}>Thử lại</button></div>}
    {phase === 'loading' && <p role="status">Đang tải dữ liệu…</p>}
    {mode === 'tables' && <>
      <form className="flex flex-wrap gap-3 rounded-xl border bg-card p-5" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); if (await mutate('/tables', 'POST', { name: values.get('name'), seats: Number(values.get('seats')) })) form.reset(); }}>
        <label className="text-sm">Tên bàn<input name="name" required maxLength={80} className={`${input} ml-2`} placeholder="Bàn sân vườn" /></label><label className="text-sm">Ghế<input name="seats" type="number" min="1" max="30" defaultValue={4} className={`${input} ml-2 w-20`} required /></label><button disabled={busy} className={button}>Thêm bàn</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.tables.map((table) => <article key={table.id} className={`rounded-xl border p-5 ${table.orderId ? 'border-blue-300 bg-[#d3e1e9]' : 'bg-card'}`}><div className="flex justify-between gap-3"><h2 className="text-lg font-semibold">{table.name}</h2><span className="text-sm">{table.seats} ghế</span></div><p className="my-4 text-sm text-muted-foreground">{table.orderId ? 'Đang có khách' : 'Bàn trống'}</p>{table.orderId ? <Link className={button} href="/sample/orders">Xem order</Link> : <div className="flex gap-2"><button disabled={busy} className={button} onClick={() => mutate('/orders', 'POST', { tableId: table.id })}>Mở order</button><button disabled={busy} className="rounded-lg border px-3 py-2 text-sm" onClick={() => { if (confirm(`Xóa ${table.name}?`)) void mutate(`/tables/${table.id}`, 'DELETE'); }}>Xóa</button></div>}</article>)}</div>
      {data.tables.length === 0 && !busy && <p>Chưa có bàn. Thêm bàn để bắt đầu.</p>}
    </>}
    {mode === 'orders' && <div className="grid items-start gap-6 lg:grid-cols-[230px_1fr]">
      <section className="space-y-2 rounded-xl border bg-card p-4"><h2 className="mb-3 font-semibold">Order đang hoạt động</h2>{active.map((row) => <button key={row.id} className={`block w-full rounded-lg border p-3 text-left ${order?.id === row.id ? 'bg-muted' : ''}`} onClick={() => setSelected(row.id)}><span className="font-medium">{row.tableName}</span><span className="mt-1 block text-xs text-muted-foreground">{statusNames[row.status]} · {money(row.total)}</span></button>)}{active.length === 0 && <p className="text-sm">Chưa có order. <Link href="/sample/tables" className="text-primary underline">Mở bàn</Link></p>}</section>
      {order && <section className="rounded-xl border bg-card p-5"><h2 className="text-xl font-semibold">{order.tableName}</h2><p className="mt-2 text-sm text-muted-foreground">{statusNames[order.status]}</p>
        {order.status === 'open' && <form className="my-5 flex flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); const values = new FormData(event.currentTarget); const menuItemId = String(values.get('dish')); const current = order.lines.find((line) => line.menuItemId === menuItemId)?.quantity ?? 0; void mutate(`/orders/${order.id}/lines`, 'PATCH', { menuItemId, quantity: current + Number(values.get('quantity')) }); }}><label className="sr-only" htmlFor="dish">Chọn món</label><select id="dish" name="dish" className={input} required><option value="">Chọn món…</option>{data.menu.filter((dish) => dish.isAvailable).map((dish) => <option key={dish.id} value={dish.id}>{dish.name} · {money(dish.price)}</option>)}</select><label className="sr-only" htmlFor="quantity">Số lượng</label><input id="quantity" name="quantity" type="number" min="1" max="99" defaultValue={1} required className={`${input} w-20`} /><button className={button} disabled={busy}>Thêm món</button></form>}
        <ul className="my-5 divide-y divide-border">{order.lines.map((line) => <li key={line.menuItemId} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium">{line.name}</p><p className="text-sm text-muted-foreground">{money(line.price)} × {line.quantity}</p></div><div className="flex items-center gap-3">{order.status === 'open' && <><button aria-label={`Giảm ${line.name}`} disabled={busy} className="rounded border px-3 py-1" onClick={() => mutate(`/orders/${order.id}/lines`, 'PATCH', { menuItemId: line.menuItemId, quantity: line.quantity - 1 })}>−</button><button aria-label={`Tăng ${line.name}`} disabled={busy} className="rounded border px-3 py-1" onClick={() => mutate(`/orders/${order.id}/lines`, 'PATCH', { menuItemId: line.menuItemId, quantity: line.quantity + 1 })}>+</button></>}<span>{money(line.price * line.quantity)}</span></div></li>)}</ul>
        <p className="mb-5 text-xl font-semibold">Tổng: {money(order.total)}</p><div className="flex flex-wrap gap-3">{order.status === 'open' && <button className={button} disabled={busy || !order.lines.length} onClick={() => mutate(`/orders/${order.id}/status`, 'PATCH', { status: 'preparing' })}>Gửi pha chế</button>}{order.status === 'preparing' && <button className={button} disabled={busy} onClick={() => mutate(`/orders/${order.id}/status`, 'PATCH', { status: 'served' })}>Đã phục vụ</button>}{order.status === 'served' && <Link href="/sample/payments" className={button}>Thu tiền</Link>}<button disabled={busy} className="rounded-lg border px-4 py-2 text-sm text-red-800" onClick={() => { if (confirm('Hủy order và giải phóng bàn?')) void mutate(`/orders/${order.id}/status`, 'PATCH', { status: 'cancelled' }); }}>Hủy order</button></div>
      </section>}
    </div>}
    {mode === 'payments' && <>
      <div className="grid gap-4 md:grid-cols-2">{active.filter((row) => row.status === 'served').map((row) => <PaymentForm key={row.id} order={row} busy={busy} pay={(body) => mutate(`/orders/${row.id}/pay`, 'POST', body)} />)}</div>
      {!active.some((row) => row.status === 'served') && <p className="rounded-xl border bg-card p-5">Không có order chờ thanh toán.</p>}
      <h2 className="text-xl font-semibold">Hóa đơn đã thu ({data.receipts.length})</h2>
      {data.receipts.map((receipt) => <details key={receipt.id} className="rounded-xl border bg-card p-5"><summary className="cursor-pointer font-medium">{receipt.tableName} · {money(receipt.total)} · {new Date(receipt.paidAt).toLocaleString('vi-VN')}</summary><div className="mt-4 space-y-2 text-sm"><p className="break-all text-muted-foreground">Hóa đơn: {receipt.id}</p>{receipt.lines.map((line) => <p key={line.menuItemId}>{line.name} × {line.quantity}: {money(line.price * line.quantity)}</p>)}<p>{receipt.method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'} · Nhận {money(receipt.received)} · Thối {money(receipt.change)}</p></div></details>)}
    </>}
  </div>;
}

function PaymentForm({ order, busy, pay }: { order: Order; busy: boolean; pay: (body: unknown) => Promise<boolean> }) {
  // Phương thức chỉ ảnh hưởng form này nên state để ngay trong component con.
  const [method, setMethod] = useState('cash');
  return <form className="space-y-4 rounded-xl border bg-card p-5" onSubmit={(event) => { event.preventDefault(); const values = new FormData(event.currentTarget); if (confirm(`Xác nhận thu ${money(order.total)} cho ${order.tableName}?`)) void pay({ method, received: Number(values.get('received')) }); }}><h2 className="text-xl font-semibold">{order.tableName} · {money(order.total)}</h2><label className="block text-sm">Phương thức<select value={method} onChange={(event) => setMethod(event.target.value)} className={`${input} ml-3`}><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select></label>{method === 'cash' && <label className="block text-sm">Tiền nhận<input name="received" type="number" min={order.total} step="1" defaultValue={order.total} required className={`${input} ml-3 w-40`} /></label>}<button disabled={busy} className={button}>Xác nhận đã thu tiền</button></form>;
}
