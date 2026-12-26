import { z } from "zod";

export const PlatformSchema = z.enum(["WEB", "NATIVE"]);

export const DeviceSortSchema = z.enum(["MOBILE", "TABLET", "PC"]);

export const DeviceSchema = z.object({
  device_id: z.uuid(),
  device_sort: DeviceSortSchema,
  device_name: z.string().trim().min(1).max(100),
});

export type DeviceSort = z.infer<typeof DeviceSortSchema>;
export type DeviceInfo = z.infer<typeof DeviceSchema>;
export type Platform = z.infer<typeof PlatformSchema>;
