import { z } from "zod";

export const JusoSchema = z.object({
  liNm: z.string(),
  rest: z.string(),
  siNm: z.string(),
  emdNm: z.string(),
  sggNm: z.string(),
  zipNo: z.string(),
  bdMgtSn: z.string(),
  rnMgtSn: z.string(),
  roadAddr: z.string(),
  jibunAddr: z.string(),
});

export type Juso = z.infer<typeof JusoSchema>;

export const BizEntitySchema = z.object({
  name: z.string(),
  ceo: z.string(),
  regi: z.string().length(10),
  id: z.uuid(),
  user_id: z.uuid(),
  juso: JusoSchema,
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  pin_code: z.string().nullable(),
});
export type BizEntity = z.infer<typeof BizEntitySchema>;

export const BizSubjectEntitySchema = z.object({
  value: z.string(),
  biz_id: z.uuid(),
  created_at: z.iso.datetime({ offset: true }),
});
export type BizSubjectEntity = z.infer<typeof BizSubjectEntitySchema>;

export const BizContactEntitySchema = z.object({
  value: z.string(),
  sort: z.literal(["MOBILE", "LAND_LINE", "SNS", "EMAIL"]),
  biz_id: z.uuid(),
  created_at: z.iso.datetime({ offset: true }),
});
export type BizContactEntity = z.infer<typeof BizContactEntitySchema>;

export const BizRawSchema = BizEntitySchema.extend({
  subjects: z.array(BizSubjectEntitySchema.pick({ value: true })),
  contacts: z.array(BizContactEntitySchema.pick({ value: true })),
});
export type BizRaw = z.infer<typeof BizRawSchema>;

export const UserBizSchema = BizRawSchema.omit({ subjects: true }).extend({
  subjects: z.array(z.string()),
});

export type UserBiz = z.infer<typeof UserBizSchema>;

export const BizBodySchema = UserBizSchema.omit({
  created_at: true,
  updated_at: true,
  id: true,
  contacts: true,
}).extend({
  contacts: BizContactEntitySchema.omit({ created_at: true, biz_id: true }),
});
export type BizBody = z.infer<typeof BizBodySchema>;

export const RegiBodySchema = 