import { IsEmail, IsString, Matches } from 'class-validator';

export class AdminLoginEmailDto {
  @IsEmail()
  email: string;
}

export class VerifyAdminLoginOtpDto extends AdminLoginEmailDto {
  @IsString()
  @Matches(/^[0-9]{6}$/)
  otp: string;
}
