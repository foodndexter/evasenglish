import { z } from "zod";

export const AttendanceQRSchema = z.object({
  token: z.string().min(1),
  expiresAt: z.number().int().positive(),
  expiresIn: z.number().int().positive(),
});

export type AttendanceQR = z.infer<typeof AttendanceQRSchema>;

export const AttendanceQRPayloadSchema = z.object({
  biz_id: z.uuid(),
  type: z.literal("attendance"),
  jti: z.uuid(),
});

export type AttendanceQRPayload = z.infer<typeof AttendanceQRPayloadSchema>;

export const VerifiedAttendanceQRPayloadSchema =
  AttendanceQRPayloadSchema.extend({
    iat: z.number().int().positive(),
    exp: z.number().int().positive(),
  });

export type VerifiedAttendanceQRPayload = z.infer<
  typeof VerifiedAttendanceQRPayloadSchema
>;
