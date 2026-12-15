import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService, type Role } from './auth.service.js';
import { sessionToken } from './access.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService, private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    // SameSite kết hợp Origin để từ chối mutation từ website khác dùng cookie người dùng.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && request.headers.origin) {
      const allowed = (process.env.WEB_ORIGIN ?? 'http://localhost:20481,http://127.0.0.1:20481').split(',');
      if (!allowed.includes(request.headers.origin)) throw new ForbiddenException('Origin không được phép');
    }
    if (this.reflector.getAllAndOverride('public', [context.getHandler(), context.getClass()])) return true;
    const user = this.auth.authenticate(sessionToken(request.headers.cookie));
    const roles = this.reflector.getAllAndOverride<Role[]>('roles', [context.getHandler(), context.getClass()]);
    if (roles && !roles.includes(user.role)) throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này');
    Object.assign(request, { user }); return true;
  }
}
