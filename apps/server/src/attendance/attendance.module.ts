import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AttendanceService } from './attendance.service.js';
import { AttendanceController } from './attendance.controller.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
