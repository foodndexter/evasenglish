import {
  Injectable,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { SmsService } from '../sms/sms.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';

import { BadRequestException, ConflictException } from '@nestjs/common';

import { randomBytes, createHash } from 'node:crypto';

import type { SmsVerify, SmsVerifyResponse } from '@evasenglish/contracts';

@Injectable()
export class VerificationService {
  constructor(
    private readonly config: ConfigService,
    private readonly sms: SmsService,
    private readonly supabase: SupabaseService,
  ) {}

  generateCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  hashCode(mobile: string, code: string): string {
    const secret = this.config.getOrThrow<string>('SMS_CODE_SECRET');

    return createHmac('sha256', secret)
      .update(`${mobile}:${code}`)
      .digest('hex');
  }

  compareCode(mobile: string, code: string, storedHash: string): boolean {
    const hash = this.hashCode(mobile, code);

    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(storedHash, 'hex');

    if (a.length !== b.length) return false;

    return timingSafeEqual(a, b);
  }

  async sendCode(mobile: string) {
    const db = this.supabase.client;

    const expiresIn = Number(this.config.getOrThrow('SMS_CODE_EXPIRES_IN'));

    const resendInterval = Number(
      this.config.getOrThrow('SMS_RESEND_INTERVAL'),
    );

    const now = Date.now();

    const { data: existing, error: selectError } = await db
      .from('sms_verifications')
      .select('updated_at')
      .eq('mobile', mobile)
      .maybeSingle();

    if (selectError) {
      throw new InternalServerErrorException('인증 정보를 조회할 수 없습니다.');
    }

    // 재발송 시간 제한
    if (existing) {
      const elapsed = now - new Date(existing.updated_at).getTime();

      if (elapsed < resendInterval * 1000) {
        const retryAfter = Math.ceil((resendInterval * 1000 - elapsed) / 1000);

        throw new HttpException(
          {
            message: `${retryAfter}초 후 다시 요청해 주세요.`,
            retryAfter,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    // 인증번호 생성 및 해싱
    const code = this.generateCode();
    const code_hash = this.hashCode(mobile, code);

    const expiresAt = now + expiresIn * 1000;

    // Supabase 저장
    const { error } = await db.from('sms_verifications').upsert(
      {
        mobile,
        code_hash,
        attempts: 0,
        expires_at: new Date(expiresAt).toISOString(),
        verified_at: null,
        verification_token_hash: null,
        verification_expires_at: null,
        consumed_at: null,
        updated_at: new Date(now).toISOString(),
      },
      {
        onConflict: 'mobile',
      },
    );

    if (error) {
      throw new InternalServerErrorException('인증번호를 저장할 수 없습니다.');
    }

    // Mock SMS 발송
    await this.sms.sendVerificationCode(mobile, code);

    return {
      success: true,
      expiresAt,
      expiresIn,
      resendInterval,
    };
  }

  generateVerificationToken(): string {
    return randomBytes(32).toString('hex');
  }

  hashVerificationToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async verifyCode({ mobile, code }: SmsVerify): Promise<SmsVerifyResponse> {
    const db = this.supabase.client;

    const maxAttempts = Number(this.config.getOrThrow('SMS_MAX_ATTEMPTS'));

    const expiresIn = Number(
      this.config.getOrThrow('SMS_VERIFICATION_EXPIRES_IN'),
    );

    const { data, error } = await db
      .from('sms_verifications')
      .select('*')
      .eq('mobile', mobile)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException('인증 정보를 조회할 수 없습니다.');
    }

    if (!data) {
      throw new BadRequestException('인증번호를 먼저 요청해 주세요.');
    }

    const now = Date.now();

    if (new Date(data.expires_at).getTime() <= now) {
      throw new BadRequestException('인증번호가 만료되었습니다.');
    }

    if (data.verified_at) {
      throw new BadRequestException('이미 사용된 인증번호입니다.');
    }

    if (data.attempts >= maxAttempts) {
      throw new BadRequestException(
        '인증 횟수를 초과했습니다. 다시 요청해 주세요.',
      );
    }

    const isValid = this.compareCode(mobile, code, data.code_hash);

    // 인증번호 불일치
    if (!isValid) {
      const attempts = data.attempts + 1;

      const { data: updated, error: updateError } = await db
        .from('sms_verifications')
        .update({ attempts })
        .eq('id', data.id)
        .eq('attempts', data.attempts)
        .eq('code_hash', data.code_hash)
        .eq('expires_at', data.expires_at)
        .is('verified_at', null)
        .gt('expires_at', new Date().toISOString())
        .select('id')
        .maybeSingle();

      if (updateError) {
        throw new InternalServerErrorException(
          '인증 정보를 수정할 수 없습니다.',
        );
      }

      if (!updated) {
        throw new ConflictException(
          '인증 상태가 변경되었습니다. 다시 시도해 주세요.',
        );
      }

      throw new BadRequestException({
        message: '인증번호가 일치하지 않습니다.',
        remainingAttempts: maxAttempts - attempts,
      });
    }

    // 회원가입 인증 토큰 생성
    const verificationToken = this.generateVerificationToken();

    const verification_token_hash =
      this.hashVerificationToken(verificationToken);

    const expiresAt = now + expiresIn * 1000;

    const { data: verified, error: verifyError } = await db
      .from('sms_verifications')
      .update({
        verified_at: new Date(now).toISOString(),
        verification_token_hash,
        verification_expires_at: new Date(expiresAt).toISOString(),
      })
      .eq('id', data.id)
      .eq('code_hash', data.code_hash)
      .eq('expires_at', data.expires_at)
      .eq('attempts', data.attempts)
      .is('verified_at', null)
      .gt('expires_at', new Date().toISOString())
      .select('id')
      .maybeSingle();

    if (verifyError) {
      throw new InternalServerErrorException('인증 정보를 저장할 수 없습니다.');
    }

    if (!verified) {
      throw new ConflictException(
        '인증 상태가 변경되었습니다. 다시 시도해 주세요.',
      );
    }

    return {
      success: true,
      verificationToken,
      expiresAt,
      expiresIn,
      refreshToken,
    };
  }
}
