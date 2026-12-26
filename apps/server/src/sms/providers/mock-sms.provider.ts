import { Injectable, Logger } from '@nestjs/common';
import type { SmsProvider, SmsMessage } from '../sms.interface.js';

@Injectable()
export class MockSmsProvider implements SmsProvider {
  private readonly logger = new Logger(MockSmsProvider.name);

  async send({ to, message }: SmsMessage): Promise<void> {
    this.logger.log(`\n[MOCK SMS]\nTo: ${to}\nMessage: ${message}\n`);
  }
}
