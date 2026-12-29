import { z } from "zod";

export const OrganizationSortSchema = z.enum([
  "어린이집",
  "유치원",
  "초등학교",
  "중학교",
  "고등학교",
  "전문대",
  "4년제 대학교",
  "직장",
]);

export type OrganizationSort = z.infer<typeof OrganizationSortSchema>;

export const OrganizationEntitySchema = z.object({
  id: z.uuid(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  sort: OrganizationSortSchema,
  biz_id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
});

export type OrganizationEntity = z.infer<typeof OrganizationEntitySchema>;

export const BizOrganizationSchema = OrganizationEntitySchema.omit({
  biz_id: true,
});
export type BizOrganization = z.infer<typeof BizOrganizationSchema>;

export const StudentOrganizationBodySchema = z.object({
  student_id: z.uuid(),
  organization_id: z.uuid(),
  description: z.string().nullable(),
});

export type StudentOrganizationBody = z.infer<
  typeof StudentOrganizationBodySchema
>;

export const OrganizationBodySchema = BizOrganizationSchema.omit({
  created_at: true,
  id: true,
  updated_at: true,
});

export type OrganizationBody = z.infer<typeof OrganizationBodySchema>;
