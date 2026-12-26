import { Inject, Injectable } from '@nestjs/common';
import { SMS_PROVIDER } from './sms.interface.js';
import type { SmsProvider, SmsMessage } from './sms.interface.js';

@Injectable()
export class SmsService {
  constructor(
    @Inject(SMS_PROVIDER)
    private readonly provider: SmsProvider,
  ) {}

  async send(data: SmsMessage): Promise<void> {
    await this.provider.send(data);
  }

  async sendVerificationCode(mobile: string, code: string): Promise<void> {
    await this.send({
      to: mobile,
      message: `[에바즈 영어] 인증번호는 [${code}]입니다. 3분 이내에 입력해 주세요.`,
    });
  }
}
