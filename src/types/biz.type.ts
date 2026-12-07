import { z } from "zod";
import { userSchema } from "./user.type";
import { jusoSchema } from "./juso.types";

export const bizContactSortSchema = z.enum([
  "LAND_LINE",
  "MOBILE",
  "EMAIL",
  "SNS",
]);
export type BizContactSort = z.infer<typeof bizContactSortSchema>;

export const bizContactSorts: BizContactSort[] = [
  "MOBILE",
  "LAND_LINE",
  "EMAIL",
  "SNS",
];
export const getKorSort = (payload: BizContactSort) => {
  switch (payload) {
    case "EMAIL":
      return "이메일";
    case "LAND_LINE":
      return "일반전화";
    case "MOBILE":
      return "휴대전화";
    case "SNS":
      return payload;
  }
};
export const bizContactSchema = z.object({
  value: z.string(),
  sort: bizContactSortSchema,
  created_at: z.date(),
  biz_id: z.uuid(),
  name: z.string().nullable(),
});

export const bizContatctPayloadSchema = bizContactSchema.omit({
  created_at: true,
  biz_id: true,
});

export type BizContact = z.infer<typeof bizContactSchema>;

export type BizContactPayload = z.infer<typeof bizContatctPayloadSchema>;

export const bizEntitySchema = z.object({
  id: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  password: z.string(),
  regi: z.string().length(10),
  juso: jusoSchema,
  subjects: z.array(z.string()),
  name: z.string(),
  ceo: z.string(),
  contacts: z.array(bizContactSchema),
});

export type BizEntity = z.infer<typeof bizEntitySchema>;

export const bizSchema = bizEntitySchema.omit({ password: true });

export type Biz = z.infer<typeof bizSchema>;

export const bizPayloadSchema = bizEntitySchema.omit({
  createdAt: true,
  updatedAt: true,
});

export type BizPayload = z.infer<typeof bizPayloadSchema>;

export const bizUserSchema = userSchema.extend({ biz: z.array(bizSchema) });

export type BizUser = z.infer<typeof bizUserSchema>;
