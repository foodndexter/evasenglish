import {
  Biz,
  BizUser,
  Lesson,
  Organization,
  Parent,
  StudentEntity,
} from "@/types";
import { queryOptions } from "@tanstack/react-query";

export async function queryFn<T>(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data as T;
}

const queryKeys = {
  user: {
    own: (user_id: string) =>
      queryOptions({
        queryKey: ["user", user_id],
        queryFn: async () => await queryFn<BizUser>("/api/auth"),
      }),
  },

  biz: {
    bizOnly: (biz_id: string) => queryOptions({ queryKey: ["biz", biz_id] }),
    bizWithAll: (biz_id: string) =>
      queryOptions({
        queryKey: ["biz", biz_id, "all"],
        queryFn: async () => {},
      }),
  },

  lesson: {
    list: (biz_id: string) =>
      queryOptions({
        queryKey: ["lessons", biz_id],
        queryFn: async () => {
          if (!biz_id) throw new Error("Need a biz_id");
          return await queryFn(`/api/biz/${biz_id}/lessons`);
        },
      }),
    single: (biz_id: string, lesson_id: string) =>
      queryOptions({
        queryKey: ["lessons", biz_id, lesson_id],
        queryFn: async () =>
          await queryFn(`/api/biz/${biz_id}/lessons/${lesson_id}`),
      }),
  },
};

export default queryKeys;

export type BizData = Biz & {
  lessons: Lesson[];
  organizations: Organization[];
  parents: Parent[];
  students: StudentEntity[];
};
