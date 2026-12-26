import { z } from "zod";

export const MobileSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/-/g, ""))
  .pipe(z.string().regex(/^010\d{8}$/, "올바른 휴대폰 번호를 입력해 주세요."));

export const SmsSendSchema = z.object({
  mobile: MobileSchema,
});

export const SmsVerifySchema = z.object({
  mobile: MobileSchema,
  code: z.string().regex(/^\d{6}$/, "인증번호 6자리를 입력해 주세요."),
});

export const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(50),

  password: z.string().min(8).max(128),

  verificationToken: z.string().min(1),

  termsAgreed: z.literal(true),

  privacyAgreed: z.literal(true),
});

export type SmsSend = z.infer<typeof SmsSendSchema>;

export type SmsVerify = z.infer<typeof SmsVerifySchema>;

export type Register = z.infer<typeof RegisterSchema>;

export const SmsSendResponseSchema = z.object({
  success: z.literal(true),
  expiresAt: z.number().int().positive(),
  expiresIn: z.number().int().positive(),
  resendInterval: z.number().int().positive(),
});

export const SmsVerifyResponseSchema = z.object({
  success: z.literal(true),
  verificationToken: z.string().min(1),
  expiresAt: z.number().int().positive(),
  expiresIn: z.number().int().positive(),
});

export type SmsVerifyResponse = z.infer<typeof SmsVerifyResponseSchema>;

export const RegisterResponseSchema = z.object({
  success: z.literal(true),
  user_id: z.uuid(),
});

export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
