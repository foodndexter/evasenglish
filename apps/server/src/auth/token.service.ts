import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

export type TokenPayload = {
  sub: string;
  type: 'access' | 'refresh';
  jti: string;
};

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signAccessToken(userId: string) {
    return this.jwt.signAsync(
      {
        sub: userId,
        type: 'access',
        jti: randomUUID(),
      } satisfies TokenPayload,
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: Number(this.config.getOrThrow('JWT_ACCESS_EXPIRES_IN')),
        algorithm: 'HS256',
      },
    );
  }

  async signRefreshToken(userId: string) {
    return this.jwt.signAsync(
      {
        sub: userId,
        type: 'refresh',
        jti: randomUUID(),
      } satisfies TokenPayload,
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: Number(this.config.getOrThrow('JWT_REFRESH_EXPIRES_IN')),
        algorithm: 'HS256',
      },
    );
  }

  async issueTokens(userId: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(userId),
      this.signRefreshToken(userId),
    ]);

    return { accessToken, refreshToken };
  }

  async verifyAccessToken(token: string): Promise<TokenPayload> {
    try {
      const payload = await this.jwt.verifyAsync<TokenPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        algorithms: ['HS256'],
      });

      if (payload.type !== 'access' || !payload.sub || !payload.jti) {
        throw new Error('Invalid token payload');
      }

      return payload;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload> {
    try {
      const payload = await this.jwt.verifyAsync<TokenPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });

      if (payload.type !== 'refresh' || !payload.sub || !payload.jti) {
        throw new Error('Invalid token payload');
      }

      return payload;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
