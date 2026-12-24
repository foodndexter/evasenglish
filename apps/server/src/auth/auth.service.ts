import { Injectable, InternalServerErrorException } from '@nestjs/common';

import type { LoginUser } from '@evasenglish/contracts';
import { SupabaseService } from '../supabase/supabase.service.js';

@Injectable()
export class AuthService {
  constructor(private readonly supabase: SupabaseService) {}

  async login(body: LoginUser) {
    const { error } = await this.supabase.client
      .from('users')
      .select('id')
      .limit(1);

    if (error) {
      console.error(error);
      throw new InternalServerErrorException('Database query failed');
    }

    return {
      success: true,
      identifier: body.identifier,
      database: 'connected',
    };
  }
}
