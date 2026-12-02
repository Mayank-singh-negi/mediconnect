import { Body, Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { AdminRegistrationDto } from './dto/admin-registration.dto';
import { LoginDto } from './dto/login.dto';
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
}
