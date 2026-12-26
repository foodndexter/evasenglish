import { z } from "zod";

export const AttendanceLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().nonnegative(),
  timestamp: z.number().int().positive(),
});

export type AttendanceLocation = z.infer<typeof AttendanceLocationSchema>;

export const AttendanceVerifySchema = z.object({
  qrToken: z.string().min(1),
  student_id: z.uuid(),
  location: AttendanceLocationSchema,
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

export type AttendanceVerify = z.infer<typeof AttendanceVerifySchema>;

export const AttendanceQRSchema = z.object({
  token: z.string().min(1),
  expiresAt: z.number().int().positive(),
  expiresIn: z.number().int().positive(),
});
