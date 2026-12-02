import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AdminService {
  private readonly doctors = new Map<string, any>();

  async createDoctor(body: { email: string; password: string; fullName: string; specialization: string }) {
    const id = uuidv4();
    const uniqueDoctorId = `DOC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const user = {
      id,
      role: 'doctor',
      email: body.email,
      passwordHash: await bcrypt.hash(body.password, 10),
      uniqueDoctorId,
      fullName: body.fullName,
      specialization: body.specialization,
      active: true,
    };

    this.doctors.set(id, user);

    return {
      id: user.id,
      uniqueDoctorId: user.uniqueDoctorId,
      email: user.email,
      fullName: user.fullName,
      specialization: user.specialization,
    };
  }

  listDoctors() {
    return Array.from(this.doctors.values()).map(({ passwordHash, ...doctor }) => doctor);
  }

  updateDoctor(id: string, body: { active?: boolean; specialization?: string }) {
    const doctor = this.doctors.get(id);
    if (!doctor) throw new NotFoundException('Doctor not found');

    if (body.active !== undefined) doctor.active = body.active;
    if (body.specialization) doctor.specialization = body.specialization;

    return { success: true, doctor: { ...doctor } };
  }

  regenerateDoctorId(id: string) {
    const doctor = this.doctors.get(id);
    if (!doctor) throw new NotFoundException('Doctor not found');

    doctor.uniqueDoctorId = `DOC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    return { uniqueDoctorId: doctor.uniqueDoctorId };
  }
}
