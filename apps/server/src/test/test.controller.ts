import {
  BadRequestException,
  Body,
  Controller,
  Get,
  InternalServerErrorException,
  Post,
  Res,
  UnauthorizedException,
  Req,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service.js';
import { verifyPassword } from '../common/utils/password.js';
import { TokenService } from '../auth/token.service.js';
import {
  DeviceInfo,
  type LoginBody,
  LoginBodySchema,
  UserSchema,
} from '@evasenglish/contracts';
import { userSelectQuery } from '@evasenglish/queries';
import type { Response } from 'express';
import { hashToken } from '../common/utils/token.js';
import type { Request } from 'express';

@Controller('test')
export class TestController {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly jwt: TokenService,
  ) {}
  @Get()
  async getUser(@Req() req: Request) {
    let user_id = '';
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      const refreshToken = req.cookies?.refreshToken;

      if (refreshToken) {
        const payload = await this.jwt.verifyRefreshToken(refreshToken);
        user_id = payload.sub;
      } else {
        throw new UnauthorizedException('Access Token is required');
      }
    } else {
      const payload = await this.jwt.verifyAccessToken(token);
      if (payload.sub) {
        user_id = payload.sub;
      }
    }

    const { data, error } = await this.supabase.client
      .from('users')
      .select(userSelectQuery)
      .eq('id', user_id)
      .maybeSingle();

    if (error) throw new InternalServerErrorException(error.message);
    if (!data) throw new UnauthorizedException('존재하지 않는 유저입니다.');

    return { success: true, user: data };
  }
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

    const isMobile = identifier.startsWith('010');

    const { data, error } = await this.supabase.client
      .from('users')
      .select(
        'id, name, dob, juso, email, created_at, updated_at, password_hash, mobile_verified_at',
      )
      .eq(isMobile ? 'mobile' : 'email', identifier)
      .maybeSingle();

    if (error) throw new InternalServerErrorException(error.message);

    if (!data) throw new UnauthorizedException('존재하지 않는 회원입니다.');

    const { password_hash, ...user } = data;
    const isPasswordVerified = await verifyPassword(password, password_hash);

    if (!isPasswordVerified)
      throw new UnauthorizedException('비밀번호가 틀립니다.');

    const tokens = await this.jwt.issueTokens(user.id);

    const { refreshToken, ...session }: CreateSession = {
      ...device,
      expires_at: tokens.expires_at,
      refreshToken: tokens.expires_at,
      user_id: data.id,
    };

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(tokens.expires_at),
    });

    const { error: tokenError, data: tokenData } = await this.supabase.client
      .from('user_tokens')
      .upsert(
        {
          ...session,
          token_hash: hashToken(refreshToken),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,device_id',
        },
      )
      .select('*');

    if (tokenError) {
      throw new InternalServerErrorException('Failed to create session');
    }

    console.log(tokenData);

    return {
      success: true,
      user,
      accessToken: tokens.accessToken,
    };
  }
}

type CreateSession = DeviceInfo & {
  user_id: string;
  refreshToken: string;
  expires_at: string;
};
