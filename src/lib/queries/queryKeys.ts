import {
  Biz,
  BizUser,
  Lesson,
  Organization,
  Parent,
  StudentEntity,
} from "@/types";
import { queryOptions } from "@tanstack/react-query";

async function queryFn<T>(url: string) {
  const res = await fetch(url);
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
        queryFn: async () => {
          if (!biz_id) throw new Error("Need a biz_id");
          return await queryFn<
            Biz & {
              lessons: Lesson[];
              organizations: Organization[];
              parents: Parent[];
              students: StudentEntity[];
            }
          >(`/api/biz/${biz_id}/all`);
        },
      }),
  },
};

export default queryKeys;
