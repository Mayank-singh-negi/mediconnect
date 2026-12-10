import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { randomInt } from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Doctor } from '../entities/doctor.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class AdminService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Doctor) private readonly doctors: Repository<Doctor>,
  ) {}

  async createDoctor(body: { email: string; password: string; fullName: string; specialization: string }) {
    const existing = await this.users.findOne({ where: { email: body.email.trim().toLowerCase() } });
    if (existing) throw new ConflictException('Doctor email already exists');
    const userId = uuidv4();
    const uniqueDoctorId = this.generateDoctorId();
    await this.dataSource.transaction(async (manager) => {
      await manager.save(User, manager.create(User, {
        id: userId,
        role: 'doctor',
        email: body.email.trim().toLowerCase(),
        passwordHash: await bcrypt.hash(body.password, 10),
      }));
      await manager.save(Doctor, manager.create(Doctor, {
        userId,
        fullName: body.fullName,
        specialization: body.specialization,
        uniqueDoctorId,
        qualification: null,
        clinicId: null,
        createdByAdminId: null,
      }));
    });

    return {
      id: userId,
      uniqueDoctorId,
      email: body.email.trim().toLowerCase(),
      fullName: body.fullName,
      specialization: body.specialization,
    };
  }

  async listDoctors() {
    const doctorRows = await this.doctors.find();
    return Promise.all(doctorRows.map(async (doctor) => {
      const user = await this.users.findOne({ where: { id: doctor.userId } });
      return {
        id: doctor.userId,
        email: user?.email,
        fullName: doctor.fullName,
        specialization: doctor.specialization,
        uniqueDoctorId: doctor.uniqueDoctorId,
        active: doctor.active,
      };
    }));
  }

  async updateDoctor(id: string, body: { active?: boolean; specialization?: string }) {
    const doctor = await this.doctors.findOne({ where: { userId: id } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (body.specialization) doctor.specialization = body.specialization;
    if (body.active !== undefined) doctor.active = body.active;
    await this.doctors.save(doctor);
    return { success: true, doctor };
  }

  async regenerateDoctorId(id: string) {
    const doctor = await this.doctors.findOne({ where: { userId: id } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    doctor.uniqueDoctorId = this.generateDoctorId();
    await this.doctors.save(doctor);
    return { uniqueDoctorId: doctor.uniqueDoctorId };
  }

  private generateDoctorId() {
    return `DOC-${randomInt(0, 36 ** 7).toString(36).padStart(7, '0').toUpperCase()}`;
  }
}
