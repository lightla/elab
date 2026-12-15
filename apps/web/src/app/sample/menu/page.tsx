export const instant = false;
import { MenuManager } from '@/components/sample/menu/menu-manager';
// Next.js tự động dùng default export của page.tsx làm nội dung route.
// File này nằm ở src/app/menu/page.tsx nên không cần import MenuPage ở đâu cả:
// URL /menu sẽ tự render component này.
export default function MenuPage() {
  return <MenuManager />;
}
