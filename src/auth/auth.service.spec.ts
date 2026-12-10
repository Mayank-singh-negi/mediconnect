jest.mock('@nestjs/common', () => ({
  Injectable: () => (target: any) => target,
  ConflictException: class ConflictException extends Error {},
  ForbiddenException: class ForbiddenException extends Error {},
  UnauthorizedException: class UnauthorizedException extends Error {},
}));

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

import { AuthService } from './auth.service';
import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalBootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
  const originalAdminLoginEmail = process.env.ADMIN_LOGIN_EMAIL;

  afterEach(() => {
    process.env.JWT_SECRET = originalJwtSecret;
    process.env.ADMIN_BOOTSTRAP_TOKEN = originalBootstrapToken;
    if (originalAdminLoginEmail === undefined) {
      delete process.env.ADMIN_LOGIN_EMAIL;
    } else {
      process.env.ADMIN_LOGIN_EMAIL = originalAdminLoginEmail;
    }
    jest.restoreAllMocks();
  });

  it('does not allow public admin registration', async () => {
    const usersService = {
      findByEmail: jest.fn(),
      createUser: jest.fn(),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.register('admin@example.com', 'strong-password', 'admin' as any))
      .rejects.toThrow('Admin accounts must use the bootstrap flow');
    expect(usersService.createUser).not.toHaveBeenCalled();
  });

  it('does not allow direct patient registration without OTP verification', async () => {
    const usersService = {
      findByEmail: jest.fn(),
      createUser: jest.fn(),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.register('patient@example.com', 'long-password-123', 'patient'))
      .rejects.toThrow('Direct account registration is disabled');
    expect(usersService.createUser).not.toHaveBeenCalled();
  });

  it('does not issue a login OTP for an email without a patient account', async () => {
    const usersService = { findByEmail: jest.fn().mockResolvedValue(null) };
    const signupOtps = {
      create: jest.fn(),
      save: jest.fn(),
    };
    const service = new AuthService(usersService as any, signupOtps as any, {} as any, {} as any, {} as any);

    await service.requestPatientLoginOtp('unknown@example.com');

    expect(usersService.findByEmail).toHaveBeenCalledWith('unknown@example.com');
    expect(signupOtps.save).not.toHaveBeenCalled();
  });

  it('allows the first admin only with the configured bootstrap token', async () => {
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.ADMIN_BOOTSTRAP_TOKEN = 'b'.repeat(32);
    process.env.ADMIN_LOGIN_EMAIL = 'admin@example.com';
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue(null),
      countByRole: jest.fn().mockResolvedValue(0),
      createUser: jest.fn().mockResolvedValue({ id: 'admin-1', email: 'admin@example.com', role: 'admin' }),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    const result = await service.registerAdmin('ADMIN@example.com', 'strong-password', 'b'.repeat(32));

    expect(result.user).toEqual({ id: 'admin-1', email: 'admin@example.com', role: 'admin' });
    expect(usersService.createUser).toHaveBeenCalledWith('admin@example.com', 'strong-password', 'admin');
  });

  it('rejects admin bootstrap after an admin already exists', async () => {
    process.env.ADMIN_BOOTSTRAP_TOKEN = 'b'.repeat(32);
    process.env.ADMIN_LOGIN_EMAIL = 'admin@example.com';
    const usersService = {
      countByRole: jest.fn().mockResolvedValue(1),
      findByEmail: jest.fn(),
      createUser: jest.fn(),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.registerAdmin('admin@example.com', 'strong-password', 'b'.repeat(32)))
      .rejects.toThrow('An admin account already exists');
    expect(usersService.findByEmail).not.toHaveBeenCalled();
  });

  it('rejects admin OTP requests for any email other than the configured admin email', async () => {
    process.env.ADMIN_LOGIN_EMAIL = 'mediconnect.healthapp@gmail.com';
    const usersService = { findByEmail: jest.fn() };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.requestAdminLoginOtp('other@example.com'))
      .rejects.toThrow('Admin access is not available for this email.');
    expect(usersService.findByEmail).not.toHaveBeenCalled();
  });

  it('does not allow admin password login', async () => {
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue({
        id: 'admin-1',
        email: 'mediconnect.healthapp@gmail.com',
        role: 'admin',
      }),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.login('mediconnect.healthapp@gmail.com', 'password'))
      .rejects.toThrow('Use email OTP to sign in as an admin');
  });

  it('does not allow patient password login', async () => {
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue({
        id: 'patient-1',
        email: 'patient@example.com',
        role: 'patient',
      }),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, {} as any);

    await expect(service.login('patient@example.com', 'password'))
      .rejects.toThrow('Use email OTP to sign in as a patient');
  });

  it('rejects doctor login when the doctor account is inactive', async () => {
    const user = {
      id: 'doctor-1',
      email: 'doctor@example.com',
      role: 'doctor',
      passwordHash: await bcrypt.hash('strong-password', 4),
    };
    const usersService = { findByEmail: jest.fn().mockResolvedValue(user) };
    const dataSource = {
      getRepository: jest.fn(() => ({
        findOne: jest.fn().mockResolvedValue({
          userId: 'doctor-1',
          uniqueDoctorId: 'DOC-1234567',
          active: false,
        }),
      })),
    };
    const service = new AuthService(usersService as any, {} as any, {} as any, {} as any, dataSource as any);

    await expect(service.doctorLogin('doctor@example.com', 'strong-password', 'DOC-1234567'))
      .rejects.toThrow('Invalid credentials');
  });

  it('creates an admin session only after verifying the authorized email OTP', async () => {
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.ADMIN_LOGIN_EMAIL = 'mediconnect.healthapp@gmail.com';
    const usersService = { findByEmail: jest.fn().mockResolvedValue(null) };
    let savedOtp: any;
    let emailedOtp = '';
    const adminLoginOtps = {
      findOne: jest.fn().mockImplementation(async () => savedOtp ?? null),
      create: jest.fn((value) => value),
      save: jest.fn().mockImplementation(async (value) => {
        savedOtp = value;
        return value;
      }),
      delete: jest.fn(),
    };
    const manager = {
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn((_entity, value) => value),
      save: jest.fn().mockImplementation(async (_entity, value) => ({ ...value, id: 'admin-1' })),
    };
    const dataSource = {
      transaction: jest.fn((callback) => callback(manager)),
    };
    const service = new AuthService(
      usersService as any,
      {} as any,
      {} as any,
      adminLoginOtps as any,
      dataSource as any,
    );
    jest.spyOn(service as any, 'sendVerificationEmail').mockImplementation(async (_email: string, code: string) => {
      emailedOtp = code;
    });

    await service.requestAdminLoginOtp('MEDICONNECT.HEALTHAPP@GMAIL.COM');
    const result = await service.verifyAdminLoginOtp('mediconnect.healthapp@gmail.com', emailedOtp);

    expect(result.user).toEqual({
      id: 'admin-1',
      email: 'mediconnect.healthapp@gmail.com',
      role: 'admin',
    });
    expect(result.token).toEqual(expect.any(String));
    expect(manager.delete).toHaveBeenCalledTimes(1);
    expect(manager.save).toHaveBeenCalledTimes(1);
  });
});