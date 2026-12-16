import { api as request } from './api';
export { ApiError } from './api';
// Prefix gom riêng API cafe; auth vẫn là khả năng dùng chung cho ứng dụng.
export function api<T = void>(path: string, init?: RequestInit) {
  return request<T>(`/sample${path}`, init);
}
