import { SetMetadata } from '@nestjs/common';
import type { Role } from './auth.service.js';
export const Public = () => SetMetadata('public', true);
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export function sessionToken(cookie?: string) {
  return cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('lab_session='))?.slice('lab_session='.length);
}
