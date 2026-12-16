// Policy của demo: chỉ parse/hiển thị, không tự mở URL hoặc khẳng định host tin cậy.
export function safeHttpUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}
