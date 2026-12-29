import { z } from "zod";
import { MobileSchema } from "./register.schema.js";

export const RelationshipSchema = z.enum([
  "아버지",
  "어머니",
  "할아버지",
  "할머니",
  "직접입력",
]);
export type RelationshipSchema = z.infer<typeof RelationshipSchema>;

export const ParentEntitySchema = z.object({
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  id: z.uuid(),
  name: z.string(),
  mobile: MobileSchema,
  relationship: RelationshipSchema.or(z.string()),
  biz_id: z.uuid(),
});
export type ParentEntity = z.infer<typeof ParentEntitySchema>;

export const ParentSchema = ParentEntitySchema.omit({ biz_id: true });
export type Parent = z.infer<typeof ParentSchema>;

export const ParentBodySchema = ParentSchema.omit({
  created_at: true,
  updated_at: true,
  id: true,
});

export type ParentBody = z.infer<typeof ParentBodySchema>;

export const StudentParentBodySchema = z.object({
  student_id: z.uuid(),
  parent_id: z.uuid(),
});
export type StudentParentBody = z.infer<typeof StudentParentBodySchema>;
