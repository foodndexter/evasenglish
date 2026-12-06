import { z } from "zod";

export const organizationSortSchema = z.enum([
  "어린이집",
  "유치원",
  "초등학교",
  "중학교",
  "고등학교",
  "대학교",
  "직장",
  "무직",
]);

export type OrganizationSort = z.infer<typeof organizationSortSchema>;

export const organizationSorts: OrganizationSort[] = [
  "어린이집",
  "유치원",
  "초등학교",
  "중학교",
  "고등학교",
  "대학교",
  "직장",
  "무직",
];

export const organizationSchema = z.object({
  sort: organizationSortSchema.or(z.string()),
  name: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  description: z.string().nullable(),
  id: z.string(),
});

export type Organization = z.infer<typeof organizationSchema>;

export const organizationPayloadSchema = organizationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type OrganizationPayload = z.infer<typeof organizationPayloadSchema>;
