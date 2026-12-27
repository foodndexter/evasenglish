import {
  BadRequestException,
  Body,
  Controller,
  InternalServerErrorException,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { verifyPassword } from '../common/utils/password.js';
import { TokenService } from '../auth/token.service.js';
import {
  type LoginBody,
  LoginBodySchema,
  LoginUser,
} from '@evasenglish/contracts';
import type { Response } from 'express';

@Controller('test')
export class TestController {
  constructor(
    private readonly supabse: SupabaseService,
    private readonly jwt: TokenService,
  ) {}
  @Post()
  async test(
    @Body() body: LoginBody,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = LoginBodySchema.safeParse(body);

    if (!result.success) {
      throw new BadRequestException({
        message: '잘못된 로그인 요청입니다.',
        errors: result.error.issues,
      });
    }

    const { identifier, password, device, platform } = result.data;

    console.log(result.data);
    const isMobile = identifier.startsWith('010');

    const { data, error } = await this.supabse.client
      .from('users')
      .select(
        'id, name, dob, juso, email, created_at, updated_at, password_hash, mobile_verified_at',
      )
      .eq('mobile', identifier)
      .maybeSingle();

    if (error) throw new InternalServerErrorException(error.message);

    if (!data) throw new UnauthorizedException('존재하지 않는 회원입니다.');

    const { password_hash, ...user } = data;
    const isPasswordVerified = await verifyPassword(
      body.password,
      password_hash,
    );

    if (!isPasswordVerified)
      throw new UnauthorizedException('비밀번호가 틀립니다.');

    const tokens = await this.jwt.issueTokens(user.id);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(tokens.expires_at),
    });

    return {
      success: true,
      user,
      accessToken: tokens.accessToken,
    };
  }
}
