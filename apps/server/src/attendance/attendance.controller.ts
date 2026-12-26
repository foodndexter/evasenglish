import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { AttendanceService } from './attendance.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  type AttendanceVerify,
  AttendanceVerifySchema,
} from '@evasenglish/contracts';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('qr/:biz_id')
  @Header('Cache-Control', 'no-store')
  issueQRToken(@Param('biz_id', ParseUUIDPipe) biz_id: string) {
    return this.attendanceService.issueQRToken(biz_id);
  }

  @Post('verify')
  @HttpCode(200)
  verify(
    @Body(new ZodValidationPipe(AttendanceVerifySchema))
    body: AttendanceVerify,
  ) {
    return this.attendanceService.verifyAttendance(body);
  }
}
