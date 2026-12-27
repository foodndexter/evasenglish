import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { SupabaseModule } from './supabase/supabase.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { SmsModule } from './sms/sms.module.js';
import { TestModule } from './test/test.module.js';
import { TokenModule } from './auth/token.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    SupabaseModule,
    AttendanceModule,
    SmsModule,
    TestModule,
    TokenModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
