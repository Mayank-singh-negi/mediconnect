import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('admin_login_otps')
export class AdminLoginOtp {
  @PrimaryColumn()
  email: string;

  @Column()
  otpHash: string;

  @Column()
  expiresAt: Date;

  @Column()
  lastSentAt: Date;

  @Column({ default: 0 })
  attempts: number;
}
