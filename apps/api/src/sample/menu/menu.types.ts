export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  categoryId?: string;
};

export type CreateMenuItemInput = {
  name: string;
  description?: string;
  price: number;
  isAvailable?: boolean;
  categoryId?: string;
};

export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;
