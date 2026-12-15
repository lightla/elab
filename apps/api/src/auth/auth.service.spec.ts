import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

describe('Phiên và tài khoản', () => {
  let auth: AuthService;
  beforeEach(() => { auth = new AuthService(); });
  it('trả thông tin công khai, đăng xuất thu hồi token', () => {
    const session = auth.login('owner', 'owner', 'test');
    expect(auth.authenticate(session.token).role).toBe('owner');
    expect(session.user).not.toHaveProperty('hash');
    expect(auth.list()[0]).not.toHaveProperty('salt');
    auth.logout(session.token);
    expect(() => auth.authenticate(session.token)).toThrow(UnauthorizedException);
  });
  it('đổi quyền và khóa thu hồi phiên hiện có', () => {
    const user = auth.create({ name: 'Nhân viên', username: 'test-staff', password: 'test-password', role: 'staff' });
    const session = auth.login('test-staff', 'test-password', 'test');
    auth.update(user.id, { role: 'cashier' });
    expect(() => auth.authenticate(session.token)).toThrow(UnauthorizedException);
    const next = auth.login('test-staff', 'test-password', 'test');
    expect(next.user.role).toBe('cashier');
    auth.update(user.id, { active: false });
    expect(() => auth.authenticate(next.token)).toThrow(UnauthorizedException);
    expect(() => auth.login('test-staff', 'test-password', 'test')).toThrow(UnauthorizedException);
  });
  it('không khóa hoặc hạ quyền owner cuối cùng', () => {
    const owner = auth.list()[0];
    expect(() => auth.update(owner.id, { active: false })).toThrow(ConflictException);
    expect(() => auth.update(owner.id, { role: 'staff' })).toThrow(ConflictException);
  });
  it('mật khẩu sai và token giả không được chấp nhận', () => {
    expect(() => auth.login('owner', 'wrong', 'test')).toThrow(UnauthorizedException);
    expect(() => auth.authenticate('fake')).toThrow(UnauthorizedException);
  });
});
