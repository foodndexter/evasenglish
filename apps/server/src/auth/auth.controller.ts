import { Body, Controller, Post, HttpCode } from '@nestjs/common';

import { LoginSchema } from '@evasenglish/contracts';
import type { LoginUser } from '@evasenglish/contracts';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(
    @Body(new ZodValidationPipe(LoginSchema))
    body: LoginUser,
  ) {
    return this.authService.login(body);
  }
}
