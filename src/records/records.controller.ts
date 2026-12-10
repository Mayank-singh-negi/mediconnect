import { BadRequestException, Controller, ForbiddenException, Post, UseGuards, UploadedFile, UseInterceptors, Body, Get, Param, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { basename } from 'node:path';
import { RecordsService } from './records.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('records')
export class RecordsController {
  constructor(private readonly svc: RecordsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('patient', 'doctor')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const safeName = basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}-${uuidv4()}-${safeName}`);
      },
    }),
    limits: { fileSize: 10 * 1024 * 1024 },
  }))
  @Post('upload')
  async upload(@Req() req: any, @UploadedFile() file: any, @Body() body: any) {
    if (!file) throw new BadRequestException('A medical record file is required');

    const record = {
      fileUrl: file.path,
      recordType: body.recordType ?? 'other',
      conditionTag: body.conditionTag ?? null,
      externalDoctorName: body.externalDoctorName ?? null,
      externalHospitalName: body.externalHospitalName ?? null,
      visitDate: body.visitDate ?? null,
      processingStatus: 'processing' as const,
    };

    if (req.user.role === 'patient') {
      if (body.patientId && body.patientId !== req.user.id) {
        throw new ForbiddenException('Patients can only upload records to their own account');
      }
      return this.svc.createRecord({
        ...record,
        patientId: req.user.id,
        uploadedBy: 'patient',
        source: 'self_uploaded',
      });
    }

    if (!body.patientId) throw new BadRequestException('patientId is required for doctor uploads');
    return this.svc.createRecordForDoctor(req.user.id, body.patientId, record);
  }

  @UseGuards(JwtAuthGuard)
  @Get('patient/mine')
  async mine(@Req() req: any) {
    return this.svc.listForPatient(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('patient/mine/access-log')
  async accessLog(@Req() req: any) {
    return this.svc.listAccessLogForPatient(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  @Get(':id/doctor-view')
  async getForDoctor(@Req() req: any, @Param('id') id: string) {
    return this.svc.getRecordForDoctor(req.user.id, id);
  }
}
