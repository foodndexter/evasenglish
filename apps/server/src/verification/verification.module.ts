import { Module } from '@nestjs/common';
import { VerificationService } from './verification.service.js';
import { SmsModule } from '../sms/sms.module.js';
import { SupabaseModule } from '../supabase/supabase.module.js';

@Module({
  imports: [SmsModule, SupabaseModule],
  providers: [VerificationService],
  exports: [VerificationService],
})
export class VerificationModule {}
