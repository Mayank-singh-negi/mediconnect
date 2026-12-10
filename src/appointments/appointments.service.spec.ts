jest.mock('@nestjs/common', () => ({
  Injectable: () => (target: any) => target,
  ConflictException: class ConflictException extends Error {},
  NotFoundException: class NotFoundException extends Error {},
}));

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

jest.mock('uuid', () => ({
  v4: () => 'generated-appointment-id',
}));

import { AppointmentsService } from './appointments.service';
import { ConflictException } from '@nestjs/common';

describe('AppointmentsService cancellation', () => {
  it('does not release the slot again when an appointment is already cancelled', async () => {
    const appointment = {
      id: 'appointment-1',
      patientId: 'patient-1',
      doctorId: 'doctor-1',
      slotId: 'slot-1',
      status: 'cancelled',
    };
    const manager = {
      findOne: jest.fn().mockResolvedValue(appointment),
      save: jest.fn(),
    };
    const queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager,
    };
    const service = new AppointmentsService(
      {} as any,
      {} as any,
      { createQueryRunner: jest.fn().mockReturnValue(queryRunner) } as any,
    );

    const result = await service.cancel('appointment-1', 'patient-1', 'patient');

    expect(result).toBe(appointment);
    expect(manager.findOne).toHaveBeenCalledTimes(1);
    expect(manager.save).not.toHaveBeenCalled();
    expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
  });
});

describe('AppointmentsService booking', () => {
  it('rejects a slot owned by a different doctor', async () => {
    const manager = {
      findOne: jest.fn().mockResolvedValue({
        id: 'slot-1',
        doctorId: 'doctor-2',
        status: 'available',
      }),
      save: jest.fn(),
      create: jest.fn(),
    };
    const queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager,
    };
    const service = new AppointmentsService(
      {} as any,
      {} as any,
      { createQueryRunner: jest.fn().mockReturnValue(queryRunner) } as any,
    );

    await expect(service.create({
      patientId: 'patient-1',
      doctorId: 'doctor-1',
      slotId: 'slot-1',
    })).rejects.toBeInstanceOf(ConflictException);
    expect(manager.save).not.toHaveBeenCalled();
    expect(queryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
  });
});
