export type StudyItem = { id: number; title: string; progress: { done: boolean } };

export function toggleStudyItem(items: StudyItem[], id: number): StudyItem[] {
  return items.map(item => item.id === id
    ? { ...item, progress: { ...item.progress, done: !item.progress.done } }
    : item);
}

// Mỗi lần gọi tạo một lexical binding riêng; không phải mọi closure đều đóng băng object.
export function captureCount(count: number): () => number {
  return () => count;
}
