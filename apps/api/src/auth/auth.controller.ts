import { Body, Controller, Get, Param, Patch, Post, Req, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService, COOKIE, type PublicAccount } from './auth.service.js';
import { LoginInput, StaffInput, StaffUpdateInput } from './auth.dto.js';
import { Public, Roles, sessionToken } from './access.js';

@ApiTags('auth')
@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public() @Post('auth/login')
  async login(@Body() body: LoginInput, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const { token, user } = await this.auth.login(body?.username, body?.password, request.ip ?? 'local');
    response.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 8 * 60 * 60 * 1000 });
    return user;
  }
  @Get('auth/me') me(@Req() request: Request & { user: PublicAccount }) { return request.user; }
  @Public() @Post('auth/logout')
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(sessionToken(request.headers.cookie));
    response.clearCookie(COOKIE, { path: '/' }); return { ok: true };
  }
  @Roles('owner') @Get('staff') staff() { return this.auth.list(); }
  @Roles('owner') @Post('staff') create(@Body() body: StaffInput) { return this.auth.create(body); }
  @Roles('owner') @Patch('staff/:id') update(@Param('id') id: string, @Body() body: StaffUpdateInput) { return this.auth.update(id, body); }
}
