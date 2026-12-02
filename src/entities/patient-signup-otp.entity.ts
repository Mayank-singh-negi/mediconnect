import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('patient_signup_otps')
export class PatientSignupOtp {
  @PrimaryColumn()
  email: string;

  @Column({ nullable: true })
  fullName: string | null;

  @Column({ nullable: true })
  phone: string | null;

  @Column({ nullable: true })
  dob: string | null;

  @Column({ nullable: true })
  gender: string | null;

  @Column({ default: 'signup' })
  purpose: 'signup' | 'login';

  @Column()
  otpHash: string;

  @Column()
  expiresAt: Date;

  @Column()
  lastSentAt: Date;

  @Column({ default: 0 })
  attempts: number;
}
