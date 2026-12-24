import { Controller, Get, Header, Param, ParseUUIDPipe } from '@nestjs/common';

import { AttendanceService } from './attendance.service.js';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('qr/:biz_id')
  @Header('Cache-Control', 'no-store')
  issueQRToken(@Param('biz_id', ParseUUIDPipe) biz_id: string) {
    return this.attendanceService.issueQRToken(biz_id);
  }
}
