import { Lesson, LessonPayload } from "@/types";
import { CRUD } from "./user";
import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { MutationProps } from "./biz";

export function getBizCRUDfn<T, TPayload>(url: string): CRUD<T, TPayload> {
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
    const res = await fetch(`${url}/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  return { read, post, patch, put, delete: Delete, readSingle };
}

export const lessonFn = (biz_id?: string | null) =>
  getBizCRUDfn<Lesson, LessonPayload>(`/api/biz/${biz_id}/lessons`);

export const useLessonMutation = (biz_id: string, queryKey: QueryKey) => {
  const queryClient = useQueryClient();
  const caching = async (data: any) => {
    console.log(data);
    await queryClient.invalidateQueries({ queryKey });
  };
  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: MutationProps<Lesson, LessonPayload>) => {
      switch (action) {
        case "post":
          return await lessonFn(biz_id).post(payload as LessonPayload[]);
        case "patch":
          return await lessonFn(biz_id).patch(
            payload as Partial<Lesson> & { id: string },
          );
        case "put":
          return await lessonFn(biz_id).put(payload as Lesson);
        case "delete":
          return await lessonFn(biz_id).delete(payload as string);
      }
    },
    onSuccess: caching,
    onError: (err) => console.warn(err.message),
  });

  return { mutation, caching };
};
