import { z } from "zod";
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
    identifier: z.string(),
    password: z.string().min(1),
});
