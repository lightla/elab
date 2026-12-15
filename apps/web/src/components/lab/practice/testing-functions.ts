// Hàm thuần không đọc UI hay mạng nên cùng input luôn cho cùng output.
export function sum(a: number, b: number): number { return a + b; }
export function isValidName(value: string): boolean { return value.trim().length >= 2; }
