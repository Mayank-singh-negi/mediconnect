import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class PatientSignupDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  phone: string;
}
