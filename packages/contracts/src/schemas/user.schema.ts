import { z } from "zod";
import { DeviceSchema, PlatformSchema } from "./device.schema.js";
import { MobileSchema } from "./register.schema.js";
import { getUtf8ByteLength } from "../utils/utf8.js";

export const UserEntitySchema = z.object({
  name: z.string(),
  id: z.uuid(),
  email: z.email().nullable(),
  mobile: MobileSchema,
  dob: z.string().length(6).nullable(), // or z.date(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  password_hash: z.string(),
  mobile_verified_at: z.iso.datetime({ offset: true }),
  terms_agreed_at: z.iso.datetime({ offset: true }),
  privacy_agreed_at: z.iso.datetime({ offset: true }),
});

export const UserSchema = UserEntitySchema.omit({ password_hash: true });

export const CreateUserSchema = UserEntitySchema.pick({
  mobile: true,
  name: true,
  email: true,
  dob: true,
})
  .extend({
    password: z.string(),
    termsAgreed: z.literal(true),
    privacyAgreed: z.literal(true),
  })
  .partial({ email: true, dob: true });

export const UpdateUserSchema = CreateUserSchema.pick({
  name: true,
  dob: true,
})
  .partial()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    "수정할 항목이 없습니다.",
  );

export const LoginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
  device: DeviceSchema,
  platform: PlatformSchema,
});

export type UserEntity = z.infer<typeof UserEntitySchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type LoginUser = z.infer<typeof LoginSchema>;

export const PublicUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  mobile: MobileSchema,
});

export type PublicUser = z.infer<typeof PublicUserSchema>;

export const PasswordSchema = z
  .string()
  .min(8, "비밀번호는 8자 이상이어야 합니다.")
  .refine(
    (value) => getUtf8ByteLength(value) <= 72,
    "비밀번호는 72바이트를 초과할 수 없습니다.",
  );

export const LoginBodySchema = z.object({
  identifier: z.string().trim().min(1),

  password: z
    .string()
    .min(1)
    .refine(
      (value) => getUtf8ByteLength(value) <= 72,
      "비밀번호는 72바이트를 초과할 수 없습니다.",
    ),

  device: DeviceSchema,
  platform: PlatformSchema,
});

export type LoginBody = z.infer<typeof LoginBodySchema>;

export const EmailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const IdentifierSchema = z.union([MobileSchema, EmailSchema]);

export const LoginResponseSchema = z.object({
  success: z.literal(true),

  user: PublicUserSchema,

  accessToken: z.string().min(1),
});

export type LoginResponse = z.infer<typeof LoginResponseSchema>;
