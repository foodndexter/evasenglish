import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SessionService } from './session.service.js';
import { VerificationModule } from '../verification/verification.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { TokenService } from './token.service.js';

@Module({
  imports: [JwtModule.register({}), VerificationModule],
  controllers: [AuthController],
  providers: [AuthService, TokenService, SessionService],
  exports: [TokenService],
})
export class AuthModule {}
