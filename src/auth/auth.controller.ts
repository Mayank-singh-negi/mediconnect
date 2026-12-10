import { Body, Controller, Get, Patch, Post, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { AdminRegistrationDto } from './dto/admin-registration.dto';
import { LoginDto } from './dto/login.dto';
import { DoctorLoginDto } from './dto/doctor-login.dto';
import { AdminLoginEmailDto, VerifyAdminLoginOtpDto } from './dto/admin-login-otp.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthRateLimitGuard } from './auth-rate-limit.guard';
import {
  PatientSignupEmailDto,
  PatientSignupOtpDto,
  VerifyPatientSignupOtpDto,
} from './dto/patient-signup-otp.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(AuthRateLimitGuard)
  @Post('register')
  async register(@Body() dto: AuthCredentialsDto) {
    return this.authService.register(dto.email, dto.password, dto.role);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('bootstrap-admin')
  async bootstrapAdmin(@Body() dto: AdminRegistrationDto) {
    return this.authService.registerAdmin(dto.email, dto.password, dto.bootstrapToken);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('doctor/login')
  async doctorLogin(@Body() dto: DoctorLoginDto) {
    return this.authService.doctorLogin(dto.email, dto.password, dto.uniqueDoctorId);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('admin/login-otp')
  async requestAdminLoginOtp(@Body() dto: AdminLoginEmailDto) {
    return this.authService.requestAdminLoginOtp(dto.email);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('admin/verify-otp')
  async verifyAdminLoginOtp(@Body() dto: VerifyAdminLoginOtpDto) {
    return this.authService.verifyAdminLoginOtp(dto.email, dto.otp);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('patient/signup')
  async requestPatientSignupOtp(@Body() dto: PatientSignupOtpDto) {
    return this.authService.requestPatientSignupOtp(dto);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('patient/login-otp')
  async requestPatientLoginOtp(@Body() dto: PatientSignupEmailDto) {
    return this.authService.requestPatientLoginOtp(dto.email);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('patient/resend-otp')
  async resendPatientSignupOtp(@Body() dto: PatientSignupEmailDto) {
    return this.authService.resendPatientSignupOtp(dto.email);
  }

  @UseGuards(AuthRateLimitGuard)
  @Post('patient/verify-otp')
  async verifyPatientSignupOtp(@Body() dto: VerifyPatientSignupOtpDto) {
    return this.authService.verifyPatientSignupOtp(dto.email, dto.otp);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Request() req: { user: { id: string } }) {
    return this.authService.getAuthenticatedUserProfile(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateMe(@Request() req: { user: { id: string } }, @Body() body: {
    fullName?: string;
    dob?: string;
    gender?: string;
    bloodGroup?: string;
    emergencyContact?: string;
    phone?: string;
    notificationPreferences?: { email?: boolean; sms?: boolean; push?: boolean };
  }) {
    return this.authService.updateAuthenticatedUserProfile(req.user.id, body);
  }
}
