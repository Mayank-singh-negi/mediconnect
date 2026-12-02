import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('doctors')
  @Roles('admin')
  createDoctor(@Body() body: { email: string; password: string; fullName: string; specialization: string }) {
    return this.adminService.createDoctor(body);
  }

  @Get('doctors')
  @Roles('admin')
  listDoctors() {
    return this.adminService.listDoctors();
  }

  @Patch('doctors/:id')
  @Roles('admin')
  updateDoctor(@Param('id') id: string, @Body() body: { active?: boolean; specialization?: string }) {
    return this.adminService.updateDoctor(id, body);
  }

  @Post('doctors/:id/regenerate-id')
  @Roles('admin')
  regenerateId(@Param('id') id: string) {
    return this.adminService.regenerateDoctorId(id);
  }
}
