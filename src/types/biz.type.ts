import { z } from "zod";

export const bizEntitySchema = z.object({
  id: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  password: z.string(),
  regi: z.string().length(10),
  juso: z.string(),
  subjects: z.array(z.string()),
  name: z.string(),
  ceo: z.string(),
});

export type BizEntity = z.infer<typeof bizEntitySchema>;

export const bizSchema = bizEntitySchema.omit({ password: true });

export type Biz = z.infer<typeof bizSchema>;

export const bizContactSortSchema = z.enum([
  "LAND_LINE",
  "MOBILE",
  "EMAIL",
  "SNS",
]);
export type BizContact = z.infer<typeof bizContactSortSchema>;
export const bizContactSorts: BizContact[] = [
  "LAND_LINE",
  "MOBILE",
  "EMAIL",
  "SNS",
];
export const bizContactSchema = z.object({
  value: z.string(),
  sort: bizContactSortSchema.or(z.string()),
  created_at: z.date(),
  biz_id: z.uuid(),
});

export const bizContatctPayloadSchema = bizContactSchema.omit({
  created_at: true,
  biz_id: true,
});
