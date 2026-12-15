export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
// fetch không tự throw khi HTTP 400/500 nên phải kiểm tra ok.
export async function api<T = void>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    if (response.status === 401 && path !== '/auth/login' && path !== '/auth/me') window.dispatchEvent(new Event('lab:session-expired'));
    throw new ApiError(body?.message ?? `API lỗi (${response.status})`, response.status);
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
