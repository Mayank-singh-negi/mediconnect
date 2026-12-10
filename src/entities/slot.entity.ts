import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('slots')
export class Slot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  doctorId: string;

  @Column()
  startTime: Date;

  @Column()
  endTime: Date;

  @Column({ type: 'varchar', default: 'available' })
  status: 'available' | 'booked' | 'cancelled';
}
