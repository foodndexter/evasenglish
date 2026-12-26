import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type { AttendanceVerify } from '@evasenglish/contracts';

import {
  AttendanceQRSchema,
  VerifiedAttendanceQRPayloadSchema,
} from '@evasenglish/contracts';

import type {
  AttendanceQR,
  AttendanceQRPayload,
  VerifiedAttendanceQRPayload,
} from '@evasenglish/contracts';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async issueQRToken(biz_id: string): Promise<AttendanceQR> {
    const secret = this.config.getOrThrow<string>('JWT_ATTENDANCE_SECRET');

    const expiresIn = Number(
      this.config.getOrThrow('JWT_ATTENDANCE_EXPIRES_IN'),
    );

    const payload: AttendanceQRPayload = {
      biz_id,
      type: 'attendance',
      jti: randomUUID(),
    };

    const token = await this.jwt.signAsync(payload, {
      secret,
      expiresIn,
      algorithm: 'HS256',
    });

    const { exp } = VerifiedAttendanceQRPayloadSchema.parse(
      this.jwt.decode(token),
    );

    return AttendanceQRSchema.parse({
      token,
      expiresAt: exp * 1000,
      expiresIn,
    });
  }

  async verifyQRToken(token: string): Promise<VerifiedAttendanceQRPayload> {
    try {
      const payload = await this.jwt.verifyAsync(token, {
        secret: this.config.getOrThrow<string>('JWT_ATTENDANCE_SECRET'),
        algorithms: ['HS256'],
      });

      return VerifiedAttendanceQRPayloadSchema.parse(payload);
    } catch {
      throw new UnauthorizedException('Invalid or expired attendance QR');
    }
  }

  async verifyAttendance({ qrToken, student_id }: AttendanceVerify) {
    const payload = await this.verifyQRToken(qrToken);

    return {
      success: true,
      student_id,
      biz_id: payload.biz_id,
      verifiedAt: new Date().toISOString(),
    };
  }
}
