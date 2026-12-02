import {
  ConflictException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { UsersService } from './users.service';
import { Patient } from '../entities/patient.entity';
import { PatientSignupOtp } from '../entities/patient-signup-otp.entity';
import { User } from '../entities/user.entity';
import { PatientSignupOtpDto } from './dto/patient-signup-otp.dto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(PatientSignupOtp)
    private readonly signupOtps: Repository<PatientSignupOtp>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async register(email: string, password: string, role: 'patient' | 'doctor' | 'admin') {
    if (role === 'admin') {
      throw new ForbiddenException('Admin accounts must use the bootstrap flow');
    }
    return this.createAuthenticatedUser(email, password, role);
  }

  async registerAdmin(email: string, password: string, bootstrapToken: string) {
    const configuredToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
    if (!configuredToken || !this.secureCompare(bootstrapToken, configuredToken)) {
      throw new ForbiddenException('Invalid admin bootstrap token');
    }

    if (await this.usersService.countByRole('admin')) {
      throw new ConflictException('An admin account already exists');
    }

    return this.createAuthenticatedUser(email, password, 'admin');
  }

  private async createAuthenticatedUser(email: string, password: string, role: 'patient' | 'doctor' | 'admin') {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.usersService.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictException('User already exists');
    }
    const user = await this.usersService.createUser(normalizedEmail, password, role);
    const token = this.signToken(user.id, user.role);
    return { user: { id: user.id, email: user.email, role: user.role }, token };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email.trim().toLowerCase());
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const token = this.signToken(user.id, user.role);
    return { user: { id: user.id, email: user.email, role: user.role }, token };
  }

  async requestPatientSignupOtp(details: PatientSignupOtpDto) {
    const email = details.email.trim().toLowerCase();
    if (await this.usersService.findByEmail(email)) {
      throw new ConflictException('An account already exists for this email.');
    }

    const otp = this.createOtp();
    const now = new Date();
    const pending = this.signupOtps.create({
      email,
      fullName: details.fullName.trim(),
      phone: details.phone.replace(/[\s-]/g, ''),
      dob: details.dob,
      gender: details.gender,
      purpose: 'signup',
      otpHash: this.hashOtp(email, otp),
      expiresAt: new Date(now.getTime() + 5 * 60_000),
      lastSentAt: now,
      attempts: 0,
    });
    await this.signupOtps.save(pending);

    try {
      await this.sendVerificationEmail(email, otp);
    } catch (error) {
      await this.signupOtps.delete({ email });
      throw error;
    }

    return { message: 'Verification code sent.', email };
  }

  async requestPatientLoginOtp(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const user = await this.usersService.findByEmail(email);
    if (!user || user.role !== 'patient') {
      return { message: 'If a patient account exists for this email, a verification code will be sent.', email };
    }

    const otp = this.createOtp();
    const now = new Date();
    await this.signupOtps.save(this.signupOtps.create({
      email,
      fullName: null,
      phone: null,
      dob: null,
      gender: null,
      purpose: 'login',
      otpHash: this.hashOtp(email, otp),
      expiresAt: new Date(now.getTime() + 5 * 60_000),
      lastSentAt: now,
      attempts: 0,
    }));

    try {
      await this.sendVerificationEmail(email, otp);
    } catch (error) {
      await this.signupOtps.delete({ email });
      throw error;
    }

    return { message: 'If a patient account exists for this email, a verification code will be sent.', email };
  }

  async resendPatientSignupOtp(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const pending = await this.signupOtps.findOne({ where: { email } });
    if (!pending) {
      throw new UnauthorizedException('Request a new verification code by submitting your details again.');
    }

    const now = new Date();
    const waitMs = 30_000 - (now.getTime() - pending.lastSentAt.getTime());
    if (waitMs > 0) {
      throw new ConflictException(`Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting another code.`);
    }

    const otp = this.createOtp();
    pending.otpHash = this.hashOtp(email, otp);
    pending.expiresAt = new Date(now.getTime() + 5 * 60_000);
    pending.lastSentAt = now;
    pending.attempts = 0;
    await this.signupOtps.save(pending);

    try {
      await this.sendVerificationEmail(email, otp);
    } catch (error) {
      await this.signupOtps.delete({ email });
      throw error;
    }

    return { message: 'A new verification code was sent.', email };
  }

  async verifyPatientSignupOtp(emailInput: string, otp: string) {
    const email = emailInput.trim().toLowerCase();
    const pending = await this.signupOtps.findOne({ where: { email } });
    if (!pending) {
      throw new UnauthorizedException('This verification code is no longer valid. Request a new one.');
    }
    if (pending.expiresAt.getTime() <= Date.now()) {
      await this.signupOtps.delete({ email });
      throw new UnauthorizedException('This verification code has expired. Request a new one.');
    }
    if (!this.compareOtpHash(pending.otpHash, this.hashOtp(email, otp))) {
      pending.attempts += 1;
      if (pending.attempts >= 5) {
        await this.signupOtps.delete({ email });
        throw new UnauthorizedException('Too many incorrect codes. Start signup again to get a new code.');
      }
      await this.signupOtps.save(pending);
      throw new UnauthorizedException('The verification code is incorrect.');
    }

    const account = await this.dataSource.transaction(async (manager) => {
      const currentPending = await manager.findOne(PatientSignupOtp, { where: { email } });
      if (!currentPending || currentPending.expiresAt.getTime() <= Date.now()
        || !this.compareOtpHash(currentPending.otpHash, this.hashOtp(email, otp))) {
        throw new UnauthorizedException('This verification code is no longer valid. Request a new one.');
      }

      const existing = await manager.findOne(User, { where: { email } });
      if (currentPending.purpose === 'login') {
        if (!existing || existing.role !== 'patient') {
          throw new UnauthorizedException('This verification code is no longer valid. Request a new one.');
        }
        await manager.delete(PatientSignupOtp, { email });
        const patient = await manager.findOne(Patient, { where: { userId: existing.id } });
        return { user: existing, patient };
      }
      if (existing) throw new ConflictException('An account already exists for this email.');

      const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
      const newUser = await manager.save(User, manager.create(User, {
        email,
        phone: currentPending.phone,
        passwordHash,
        role: 'patient',
      }));
      const patient = await manager.save(Patient, manager.create(Patient, {
        userId: newUser.id,
        fullName: currentPending.fullName,
        dob: currentPending.dob,
        gender: currentPending.gender,
      }));
      await manager.delete(PatientSignupOtp, { email });
      return { user: newUser, patient };
    });

    return {
      user: {
        id: account.user.id,
        email: account.user.email,
        role: account.user.role,
        fullName: account.patient?.fullName,
        phone: account.user.phone,
        dob: account.patient?.dob,
        gender: account.patient?.gender,
      },
      token: this.signToken(account.user.id, account.user.role),
    };
  }

  async getAuthenticatedUserProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException('The signed-in account no longer exists.');
    if (user.role !== 'patient') {
      return { id: user.id, email: user.email, role: user.role };
    }

    const patient = await this.dataSource.getRepository(Patient).findOne({ where: { userId: user.id } });
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: patient?.fullName,
      phone: user.phone,
      dob: patient?.dob,
      gender: patient?.gender,
    };
  }

  private createOtp() {
    return randomInt(100_000, 1_000_000).toString();
  }

  private hashOtp(email: string, otp: string) {
    return createHmac('sha256', this.getJwtSecret()).update(`${email}:${otp}`).digest('hex');
  }

  private compareOtpHash(expected: string, actual: string) {
    const expectedBuffer = Buffer.from(expected, 'hex');
    const actualBuffer = Buffer.from(actual, 'hex');
    return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer);
  }

  private async sendVerificationEmail(email: string, otp: string) {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    if (!apiKey || !senderEmail) {
      throw new ServiceUnavailableException('Email verification is not configured. Please contact support.');
    }

    let response: Response;
    try {
      response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'MediConnect', email: senderEmail },
          to: [{ email }],
          subject: 'Your MediConnect verification code',
          textContent: `Your MediConnect verification code is ${otp}. It expires in 5 minutes.`,
          htmlContent: `<p>Your MediConnect verification code is <strong>${otp}</strong>.</p><p>It expires in 5 minutes. If you did not request this code, you can ignore this email.</p>`,
        }),
      });
    } catch {
      throw new ServiceUnavailableException('Unable to send the verification email. Please try again.');
    }

    if (!response.ok) {
      const responseBody = await response.text();
      let providerCode = '';
      let providerMessage = '';
      try {
        const providerError = JSON.parse(responseBody) as { code?: string; message?: string };
        providerCode = providerError.code ?? '';
        providerMessage = providerError.message ?? '';
      } catch {
        providerMessage = '';
      }

      const diagnostic = providerCode || `HTTP ${response.status}`;
      console.error(`Brevo email request failed (${diagnostic})${providerMessage ? `: ${providerMessage}` : ''}`);
      if (response.status === 401 || response.status === 403) {
        throw new ServiceUnavailableException(`Brevo rejected the API key or its email permission (${diagnostic}).`);
      }
      if (response.status === 400) {
        throw new ServiceUnavailableException(`Brevo rejected the sender or email request (${diagnostic}). Check the verified sender address.`);
      }
      throw new ServiceUnavailableException(`Unable to send the verification email (${diagnostic}). Please try again.`);
    }
  }

  private signToken(userId: string, role: string) {
    const secret = this.getJwtSecret();
    return jwt.sign({ sub: userId, role }, secret, { expiresIn: '7d' });
  }

  private getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 characters');
    }
    return secret;
  }

  private secureCompare(left: string, right: string) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) {
      return false;
    }
    return require('node:crypto').timingSafeEqual(leftBuffer, rightBuffer);
  }
}
