import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { Slot } from '../entities/slot.entity';
import { Doctor } from '../entities/doctor.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SlotsService {
  constructor(
    @InjectRepository(Slot) private readonly repo: Repository<Slot>,
    @InjectRepository(Doctor) private readonly doctors: Repository<Doctor>,
  ) {}

  async listDoctors(specialization?: string) {
    const all = await this.doctors.find({ where: { active: true } });
    return all
      .filter((doctor) => !specialization || specialization === 'All'
        || doctor.specialization?.toLowerCase() === specialization.toLowerCase())
      .map((doctor) => ({
        id: doctor.userId,
        name: doctor.fullName,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        clinicId: doctor.clinicId,
      }));
  }

  async createSlot(doctorId: string, startTime: Date, endTime: Date) {
    const slot = this.repo.create({ doctorId, startTime, endTime, status: 'available' });
    return this.repo.save(slot);
  }

  async listDoctorSlots(doctorId: string) {
    return this.repo.find({ where: { doctorId } });
  }

  async getAvailableSlotsForDoctor(doctorId: string) {
    return this.repo.find({
      where: { doctorId, status: 'available', startTime: MoreThan(new Date()) },
      order: { startTime: 'ASC' },
    });
  }
}
