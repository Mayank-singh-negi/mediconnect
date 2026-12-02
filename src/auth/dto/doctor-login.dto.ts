import { IsEmail, IsString, MinLength } from 'class-validator';

export class DoctorLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  uniqueDoctorId: string;
}
