import { Lesson, LessonPayload } from "@/types";
import { CRUD } from "./user";
import { queryOptions } from "@tanstack/react-query";

export function getBizCRUDfn<T, TPayload>(
  baseUrl: string,
  biz_id?: string | null,
): CRUD<T, TPayload> {
  let url = baseUrl;
  if (biz_id) {
    url = `api/biz/${biz_id}/${baseUrl}`;
  }
  const read = async (): Promise<T[]> => {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const readSingle = async (id: string): Promise<T> => {
    const res = await fetch(`${url}/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const post = async (payloads: TPayload[]): Promise<T[]> => {
    const res = await fetch(url, {
      method: "POST",
      body: JSON.stringify(payloads),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const patch = async ({
    id,
    ...payload
  }: Partial<T> & { id: string }): Promise<T> => {
    const res = await fetch(`${url}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const put = async (payload: T): Promise<T> => {
    //@ts-expect-error alway has id within
    const res = await fetch(`${url}/${payload.id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };

  const Delete = async (
    id: string,
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await fetch(`${baseUrl}/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  return { read, post, patch, put, delete: Delete, readSingle };
}

export const lessonFn = (biz_id?: string | null) =>
  getBizCRUDfn<Lesson, LessonPayload>("lesson", biz_id);

export const lessonKeys = {
  //   all: ["lessons"] as const,

  list: (biz_id?: string | null) => ["lessons", biz_id, "list"] as const,

  single: (biz_id: string, lesson_id: string) =>
    ["lessons", biz_id, "detail", lesson_id] as const,
};

export const lessonQueries = {
  list: (biz_id?: string | null) =>
    queryOptions({
      queryKey: lessonKeys.list(biz_id),
      queryFn: () => lessonFn(biz_id).read(),
      enabled: !!biz_id,
      staleTime: 1000 * 60 * 5,
    }),

  single: (biz_id: string, lesson_id: string) =>
    queryOptions({
      queryKey: lessonKeys.single(biz_id, lesson_id),
      queryFn: () => lessonFn.single(lesson_id),
      enabled: !!biz_id && !!lesson_id,
    }),
};
