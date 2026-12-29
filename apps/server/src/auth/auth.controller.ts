import { Body, Controller, Post, HttpCode, Res, Req } from '@nestjs/common';

import {
  SmsSendSchema,
  type SmsSend,
  RegisterSchema,
  type Register,
} from '@evasenglish/contracts';
import { SmsVerifySchema, type SmsVerify } from '@evasenglish/contracts';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';
import { type Response } from 'express';
import { VerificationService } from '../verification/verification.service.js';
import { ConfigService } from '@nestjs/config';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly verificationService: VerificationService,
    private readonly config: ConfigService,
  ) {}

  @Post('sms/send')
  @HttpCode(200)
  sendSms(
    @Body(new ZodValidationPipe(SmsSendSchema))
    { mobile }: SmsSend,
  ) {
    return this.verificationService.sendCode(mobile);
  }
  @Post('sms/verify')
  @HttpCode(200)
  async verifySms(
    @Res({ passthrough: true }) res: Response,
    @Body(new ZodValidationPipe(SmsVerifySchema))
    body: SmsVerify,
  ) {
    const { expiresAt, ...data } =
      await this.verificationService.verifyCode(body);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(expiresAt),
    });
    return this.verificationService.verifyCode(body);
  }
  @Post('register')
  @HttpCode(201)
  register(
    @Body(new ZodValidationPipe(RegisterSchema))
    body: Register,
  ) {
    return this.authService.register(body);
  }
}
