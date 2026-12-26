import {
  Injectable,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import {
  LoginResponseSchema,
  PublicUserSchema,
  type Login,
  type LoginResponse,
  type PublicUser,
  type Register,
  type RegisterResponse,
  type User,
} from '@evasenglish/contracts';

import { hashPassword, verifyPassword } from '../common/utils/password.js';
import { VerificationService } from '../verification/verification.service.js';

import type { LoginUser } from '@evasenglish/contracts';
import { SupabaseService } from '../supabase/supabase.service.js';
import { TokenService } from './token.service.js';
import { SessionService } from './session.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
    private readonly verificationService: VerificationService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
  ) {}
  private async validateUser({
    identifier,
    password,
  }: Pick<Login, 'identifier' | 'password'>): Promise<PublicUser> {
    const db = this.supabase.client;

    const column = /^\d+$/.test(identifier) ? 'mobile' : 'email';

    const { data: user, error } = await db
      .from('users')
      .select(
        `
          id,
          name,
          mobile,
          email,
          password_hash,
          mobile_verified_at
        `,
      )
      .eq(column, identifier)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException('회원 정보를 조회할 수 없습니다.');
    }

    if (!user || !user.password_hash) {
      throw new UnauthorizedException(
        '아이디 또는 비밀번호가 일치하지 않습니다.',
      );
    }

    const isValid = await verifyPassword(password, user.password_hash);

    if (!isValid || !user.mobile_verified_at) {
      throw new UnauthorizedException(
        '아이디 또는 비밀번호가 일치하지 않습니다.',
      );
    }

    return {
      id: user.id,
      name: user.name,
      mobile: user.mobile,
    };
  }

  async login(body: Login) {
    const user = await this.validateUser(body);

    const { accessToken, refreshToken, expires_at } =
      await this.tokenService.issueTokens(user.id);

    await this.sessionService.createSession({
      ...body.device,
      user_id: user.id,
      refreshToken,
      expires_at,
    });

    return {
      user: PublicUserSchema.parse(user),
      accessToken,
      refreshToken,
      expires_at,
    };
  }

  async register({
    name,
    password,
    verificationToken,
  }: Register): Promise<RegisterResponse> {
    const db = this.supabase.client;

    const tokenHash =
      this.verificationService.hashVerificationToken(verificationToken);

    const saltRounds = Number(this.config.getOrThrow('BCRYPT_SALT_ROUNDS'));

    const passwordHash = await hashPassword(password, saltRounds);

    const { data, error } = await db.rpc('register_user', {
      p_name: name,
      p_password_hash: passwordHash,
      p_verification_token_hash: tokenHash,
      p_terms_version: this.config.getOrThrow<string>('TERMS_VERSION'),
      p_privacy_version: this.config.getOrThrow<string>('PRIVACY_VERSION'),
    });

    if (error) {
      switch (error.message) {
        case 'INVALID_VERIFICATION_TOKEN':
          throw new BadRequestException('유효하지 않은 인증 토큰입니다.');

        case 'MOBILE_NOT_VERIFIED':
          throw new BadRequestException('휴대폰 인증이 필요합니다.');

        case 'VERIFICATION_TOKEN_CONSUMED':
          throw new BadRequestException('이미 사용된 인증 토큰입니다.');

        case 'VERIFICATION_TOKEN_EXPIRED':
          throw new BadRequestException('인증 시간이 만료되었습니다.');

        case 'MOBILE_ALREADY_REGISTERED':
          throw new ConflictException('이미 가입된 휴대폰 번호입니다.');

        default:
          if (error.code === '23505') {
            throw new ConflictException('이미 등록된 회원 정보입니다.');
          }

          throw new InternalServerErrorException(
            '회원가입 처리 중 오류가 발생했습니다.',
          );
      }
    }

    if (!data) {
      throw new InternalServerErrorException(
        '회원 정보를 생성하지 못했습니다.',
      );
    }

    return {
      success: true,
      user_id: data,
    };
  }
}
