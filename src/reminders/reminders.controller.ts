import { Body, Controller, Get, NotFoundException, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RemindersService } from './reminders.service';

@Controller('reminders')
export class RemindersController {
  constructor(private readonly service: RemindersService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: any) {
    return this.service.createReminder(body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  async mine(@Request() req: any) {
    return this.service.listForPatient(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':patientId')
  async list(@Request() req: any, @Param('patientId') patientId: string) {
    if (patientId !== req.user.id && req.user.role !== 'admin') {
      throw new NotFoundException('Reminders not found');
    }
    return this.service.listForPatient(patientId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/acknowledge')
  async acknowledge(@Request() req: any, @Param('id') id: string) {
    return this.service.acknowledgeForPatient(id, req.user.id);
  }
}
