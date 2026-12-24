import { z } from "zod";
import { DeviceSchema } from "./device.schema.js";

export const UserEntitySchema = z.object({
  name: z.string(),
  id: z.uuid(),
  email: z.email(),
  mobile: z.string().regex(/^01[016789]\d{7,8}$/),
  dob: z.string().length(6), // or z.date(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  password_hash: z.string(),
});

export const UserSchema = UserEntitySchema.omit({ password_hash: true });

export const CreateUserSchema = UserEntitySchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  password_hash: true,
}).extend({
  password: z.string(),
});

export const UpdateUserSchema = CreateUserSchema.omit({
  password: true,
}).partial();

export const LoginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
  device: DeviceSchema,
});

export type UserEntity = z.infer<typeof UserEntitySchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type LoginUser = z.infer<typeof LoginSchema>;
