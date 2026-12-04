import { BizUser, UserPayload } from "@/types";
import { queryOptions } from "@tanstack/react-query";

export type CRUD<T = any, TPayload = any> = {
  read: () => Promise<T[]>;
  post: (payloads: TPayload[]) => Promise<T[]>; //! 대용량을 고려한 로직
  patch: (payload: Partial<T> & { id: string }) => Promise<T>;
  put: (payload: T) => Promise<T>;
  delete: (id: string) => Promise<{ success: boolean; message?: string }>;
  readSingle: (id: string) => Promise<T>;
};

export type CRUDAction = keyof CRUD;

export function getCRUDfn<T, TPayload>(baseUrl: string): CRUD<T, TPayload> {
  const read = async (): Promise<T[]> => {
    const res = await fetch(baseUrl);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const readSingle = async (id: string): Promise<T> => {
    const res = await fetch(`${baseUrl}/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };

  const post = async (payloads: TPayload[]): Promise<T[]> => {
    const res = await fetch(baseUrl, {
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
    const res = await fetch(`${baseUrl}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  };
  const put = async (payload: T): Promise<T> => {
    //@ts-expect-error alway has id within
    const res = await fetch(`${baseUrl}/${payload.id}`, {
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

export const userFn = getCRUDfn<BizUser, UserPayload>("/api/user");

export const userQueries = {
  list: (user_id?: string) =>
    queryOptions({ queryKey: [user_id, "users"], queryFn: userFn.read }),
  own: (user_id?: string) =>
    queryOptions({
      queryKey: [user_id, "user"],
      queryFn: async () => {
        const users = await userFn.read();
        return users[0];
      },
    }),
};
