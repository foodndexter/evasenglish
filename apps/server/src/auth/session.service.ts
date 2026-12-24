import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DeviceInfo } from '@evasenglish/contracts';
import { SupabaseService } from '../supabase/supabase.service.js';
import { hashToken } from '../common/utils/token.js';

type CreateSession = DeviceInfo & {
  user_id: string;
  refreshToken: string;
  expires_at: string;
};

@Injectable()
export class SessionService {
  constructor(private readonly supabase: SupabaseService) {}

  async createSession({ refreshToken, ...session }: CreateSession) {
    const { error } = await this.supabase.client.from('user_tokens').upsert(
      {
        ...session,
        token_hash: hashToken(refreshToken),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,device_id',
      },
    );

    if (error) {
      throw new InternalServerErrorException('Failed to create session');
    }
  }
}
