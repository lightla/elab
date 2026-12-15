import { CreateMenuItemInput, MenuItem, UpdateMenuItemInput } from './menu.types.js';

export const MENU_REPOSITORY = Symbol('MENU_REPOSITORY');

export interface MenuRepository {
  findAll(): MenuItem[];
  findById(id: string): MenuItem | undefined;
  create(input: CreateMenuItemInput): MenuItem;
  update(id: string, input: UpdateMenuItemInput): MenuItem | undefined;
  delete(id: string): boolean;
}
