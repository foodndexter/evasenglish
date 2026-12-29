import { z } from "zod";

export const LessonSortSchema = z.enum([
  "유치부",
  "초등부",
  "중등부",
  "고등부",
  "성인부",
  "장년부",
]);
export type LessonSort = z.infer<typeof LessonSortSchema>;

export const LessonEntitySchema = z.object({
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  id: z.uuid(),
  sort: LessonSortSchema,
  name: z.string(),
  subject: z.string(),
  price_per_month: z.number(),
  length_per_min: z.number(),
  count_per_week: z.number(),
  biz_id: z.uuid(),
});

export type LessonEntity = z.infer<typeof LessonEntitySchema>;

export const LessonSchema = LessonEntitySchema.omit({ biz_id: true });

export type Lesson = z.infer<typeof LessonSchema>;

export const LessonBodySchema = LessonSchema.omit({
  created_at: true,
  updated_at: true,
  id: true,
});

export type LessonBody = z.infer<typeof LessonBodySchema>;

export const StudentLessonBodySchema = z.object({
  student_id: z.uuid(),
  lesson_id: z.uuid(),
});
export type StudentLessonBody = z.infer<typeof StudentLessonBodySchema>;
