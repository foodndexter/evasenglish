import { Body, Controller, Post, HttpCode, Res } from '@nestjs/common';

import {
  LoginSchema,
  SmsSendSchema,
  type SmsSend,
  RegisterSchema,
  type Register,
  type Login,
  type LoginResponse,
} from '@evasenglish/contracts';
import type { LoginUser } from '@evasenglish/contracts';
import { SmsVerifySchema, type SmsVerify } from '@evasenglish/contracts';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

import { VerificationService } from '../verification/verification.service.js';
import { ConfigService } from '@nestjs/config';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly verificationService: VerificationService,
    private readonly config: ConfigService,
  ) {}

  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(LoginSchema))
    body: Login,

    @Res({ passthrough: true })
    res: Response,
  ): Promise<LoginResponse> {
    const { user, accessToken, refreshToken, expires_at } =
      await this.authService.login(body);

    res.setHeader('Cache-Control', 'no-store');

    if (body.platform === 'WEB') {
      const response = LoginSchema.parse({
        success: true,
        platform: 'WEB',
        user,
        accessToken,
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: this.config.getOrThrow<string>('COOKIE_SECURE') === 'true',
        sameSite: 'lax',
        path: '/',
        expires: new Date(expires_at),
      });

      return response;
    }

    return NativeLoginResponseSchema.parse({
      success: true,
      platform: 'NATIVE',
      user,
      accessToken,
      refreshToken,
    });
  }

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
  verifySms(
    @Body(new ZodValidationPipe(SmsVerifySchema))
    body: SmsVerify,
  ) {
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
