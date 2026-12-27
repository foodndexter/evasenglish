import { Module } from '@nestjs/common';
import { TestController } from './test.controller.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import { TokenModule } from '../auth/token.module.js';

@Module({
  controllers: [TestController],
  imports: [TokenModule],
})
export class TestModule {}
