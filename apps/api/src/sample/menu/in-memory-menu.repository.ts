import { randomUUID } from 'node:crypto';
import { CreateMenuItemInput, MenuItem, UpdateMenuItemInput } from './menu.types.js';
import { MenuRepository } from './menu.repository.js';

export class InMemoryMenuRepository implements MenuRepository {
  private readonly items: MenuItem[] = [
    {
      id: 'coffee-black',
      name: 'Cà phê đen',
      description: 'Cà phê đen truyền thống.',
      price: 25000,
      isAvailable: true,
      categoryId: 'coffee',
    },
    {
      id: 'coffee-milk',
      name: 'Cà phê sữa',
      description: 'Cà phê pha cùng sữa đặc.',
      price: 30000,
      isAvailable: true,
      categoryId: 'coffee',
    },
  ];

  findAll(): MenuItem[] {
    return [...this.items];
  }

  findById(id: string): MenuItem | undefined {
    return this.items.find((item) => item.id === id);
  }

  create(input: CreateMenuItemInput): MenuItem {
    const item: MenuItem = {
      id: randomUUID(),
      name: input.name,
      description: input.description ?? '',
      price: input.price,
      isAvailable: input.isAvailable ?? true,
      categoryId: input.categoryId,
    };
    this.items.push(item);
    return item;
  }

  update(id: string, input: UpdateMenuItemInput): MenuItem | undefined {
    const item = this.findById(id);
    if (!item) return undefined;

    Object.assign(item, input);
    return item;
  }

  delete(id: string): boolean {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return false;

    this.items.splice(index, 1);
    return true;
  }
}
