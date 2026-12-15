'use client';
import { useCallback, useEffect, useReducer } from 'react';
import { api, ApiError } from '@/lib/sample-api';

export type CafeTable = { id: string; name: string; seats: number; orderId: string | null };
export type Line = { menuItemId: string; name: string; price: number; quantity: number };
export type Order = { id: string; tableId: string; tableName: string; status: 'open' | 'preparing' | 'served' | 'paid' | 'cancelled'; lines: Line[]; total: number; createdAt: string };
export type Receipt = { id: string; orderId: string; tableName: string; lines: Line[]; total: number; method: string; received: number; change: number; paidAt: string };
export type Dish = { id: string; name: string; price: number; isAvailable: boolean };
type Data = { tables: CafeTable[]; orders: Order[]; receipts: Receipt[]; menu: Dish[] };
type State = { data: Data; phase: 'loading' | 'ready' | 'saving' | 'error'; error: string };
type Action = { type: 'loading' | 'saving' } | { type: 'loaded'; data: Data } | { type: 'failed'; error: string };
const initial: State = { data: { tables: [], orders: [], receipts: [], menu: [] }, phase: 'loading', error: '' };

// Một request thay đổi đồng thời dữ liệu, loading và lỗi. Reducer gom các chuyển trạng thái
// để không rơi vào tình huống vừa saving vừa hiển thị lỗi cũ. Không chứa fetch trong reducer.
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loaded': return { data: action.data, phase: 'ready', error: '' };
    case 'failed': return { ...state, phase: 'error', error: action.error };
    default: return { ...state, phase: action.type, error: '' };
  }
}
async function load(signal?: AbortSignal): Promise<Data> {
  const [tables, orders, receipts, menu] = await Promise.all([
    api<CafeTable[]>('/tables', { signal }), api<Order[]>('/orders', { signal }),
    api<Receipt[]>('/payments', { signal }).catch((error) => { if (error instanceof ApiError && error.status === 403) return []; throw error; }), api<Dish[]>('/menu', { signal }),
  ]);
  return { tables, orders, receipts, menu };
}
export function useOperations() {
  const [state, dispatch] = useReducer(reducer, initial);
  // Effect chỉ tải snapshot ban đầu; abort dọn request nếu người dùng chuyển route.
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then((data) => dispatch({ type: 'loaded', data }))
      .catch((error) => { if (!controller.signal.aborted) dispatch({ type: 'failed', error: error.message }); });
    return () => controller.abort();
  }, []);
  const refresh = useCallback(async () => {
    dispatch({ type: 'loading' });
    try { dispatch({ type: 'loaded', data: await load() }); }
    catch (error) { dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Không tải được dữ liệu' }); }
  }, []);
  const mutate = useCallback(async (path: string, method: string, body?: unknown) => {
    dispatch({ type: 'saving' });
    try {
      await api(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      // Nạp lại sau mutation để bàn, hóa đơn và order thống nhất với nguồn dữ liệu server.
      dispatch({ type: 'loaded', data: await load() }); return true;
    } catch (error) {
      // Cửa sổ khác có thể đã sửa order. Nạp snapshot mới nhưng giữ thông báo lỗi
      // để người dùng hiểu vì sao thao tác vừa rồi không được chấp nhận.
      try { dispatch({ type: 'loaded', data: await load() }); } catch { /* Giữ snapshot cũ nếu API đang mất kết nối. */ }
      dispatch({ type: 'failed', error: error instanceof Error ? error.message : 'Thao tác thất bại' });
      return false;
    }
  }, []);
  return { ...state, mutate, refresh, busy: state.phase === 'saving' || state.phase === 'loading' };
}
export const money = (amount: number) => `${amount.toLocaleString('vi-VN')} đ`;
export const statusNames = { open: 'Đang gọi món', preparing: 'Đang pha chế', served: 'Đã phục vụ', paid: 'Đã thanh toán', cancelled: 'Đã hủy' };
