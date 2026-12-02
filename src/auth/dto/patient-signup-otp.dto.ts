import { IsDateString, IsEmail, IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';

export class PatientSignupOtpDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @Matches(/^(?:\+?91)?[0-9]{10}$/)
  phone: string;

  @IsDateString()
  dob: string;

  @IsIn(['Male', 'Female', 'Other', 'Prefer not to say'])
  gender: string;
}

export class PatientSignupEmailDto {
  @IsEmail()
  email: string;
}

export class VerifyPatientSignupOtpDto extends PatientSignupEmailDto {
  @IsString()
  @Matches(/^[0-9]{6}$/)
  otp: string;
}
