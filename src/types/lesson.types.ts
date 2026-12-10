import { z } from "zod";

export const lessonSortSchema = z.enum([
  "유치부",
  "초등부",
  "중등부",
  "고등부",
  "대학부",
  "성인부",
  "장년부",
  "노인부",
]);

export type LessonSort = z.infer<typeof lessonSortSchema>;

export const lessonSorts: LessonSort[] = [
  "유치부",
  "초등부",
  "중등부",
  "고등부",
  "대학부",
  "성인부",
  "장년부",
  "노인부",
];

export const lessonCountSchema = z.object({
  perWeek: z.number(),
  perLesson: z.number(),
});

export type LessonCount = z.infer<typeof lessonCountSchema>;

export const lessonSchema = z.object({
  name: z.string(),
  id: z.string(),
  created_at: z.number(),
  updated_at: z.number(),
  sort: lessonSortSchema,
  count_per_week: z.number(),
  length_per_lesson: z.number(),
  price_per_month: z.number(),
  subject: z.string(),
});

export type Lesson = z.infer<typeof lessonSchema>;

export const lessonPayloadSchema = lessonSchema.omit({
  created_at: true,
  updated_at: true,
  id: true,
});

export type LessonPayload = z.infer<typeof lessonPayloadSchema>;
