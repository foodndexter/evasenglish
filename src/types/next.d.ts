type ids = "biz_id" | "lesson_id";

type NextParams<K extends string = ids> = {
  params: Promise<{ [P in K]: string }>;
};
