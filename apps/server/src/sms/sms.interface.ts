export interface SmsMessage {
  to: string;
  message: string;
}

export interface SmsProvider {
  send(data: SmsMessage): Promise<void>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');
