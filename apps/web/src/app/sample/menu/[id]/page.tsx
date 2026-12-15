export const instant = false;
import { MenuDetail } from '@/components/sample/menu/menu-detail';
type MenuDetailPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return [{ id: 'coffee-black' }, { id: 'coffee-milk' }];
}

// Next.js tự động render default export này cho URL /menu/:id.
// Ví dụ: /menu/coffee-milk truyền id = "coffee-milk" vào params.
export default async function MenuDetailPage({
  params,
}: MenuDetailPageProps) {
  const { id } = await params;

  return <MenuDetail key={id} id={id} />;
}
