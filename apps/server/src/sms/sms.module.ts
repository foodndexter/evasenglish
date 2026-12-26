import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SmsService } from './sms.service.js';
import { SMS_PROVIDER } from './sms.interface.js';
import { MockSmsProvider } from './providers/mock-sms.provider.js';

@Module({
  providers: [
    SmsService,
    {
      provide: SMS_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const provider = config.getOrThrow<string>('SMS_PROVIDER');

        if (provider === 'mock' && config.get('NODE_ENV') !== 'production') {
          return new MockSmsProvider();
        }

        throw new Error('지원하지 않는 SMS Provider입니다.');
      },
    },
  ],
  exports: [SmsService],
})
export class SmsModule {}
