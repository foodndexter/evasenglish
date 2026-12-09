import {
  QueryKey,
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { getBizCRUDfn } from "./lessons";
import { CRUDAction } from "./user";
import {
  Biz,
  BizContact,
  BizContactPayload,
  BizPayload,
  BizUser,
  Lesson,
  Organization,
  Parent,
  StudentEntity,
} from "@/types";
import queryKeys from "./queryKeys";

export async function queryFn<T>(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data as T;
}

export type BizData = Biz & {
  lessons: Lesson[];
  organizations: Organization[];
  parents: Parent[];
  students: StudentEntity[];
};

export const bizFn = (biz_id?: string) =>
  getBizCRUDfn<Biz, BizPayload>("/api/biz");

export const bizQueries = {
  single: (biz_id: string) =>
    queryOptions({ queryKey: ["biz", biz_id], queryFn: bizFn(biz_id).read }),
};

export const useBizMutation = (biz_id: string, queryKey: QueryKey) => {
  const queryClient = useQueryClient();
  const caching = () => queryClient.invalidateQueries({ queryKey });

  const mutation = useMutation({
    mutationFn: async ({ action, payload }: MutationProps<Biz, BizPayload>) => {
      switch (action) {
        case "post":
          //   const payloads: BizPayload[] = payload ? [...(payload as BizPayload[])] : []
          return await bizFn(biz_id).post(payload as BizPayload[]);
        case "patch":
          return await bizFn(biz_id).patch(
            payload as Partial<BizPayload> & { id: string },
          );

        case "delete":
          return await bizFn(biz_id).delete(payload as string);

        case "put":
          return await bizFn(biz_id).put(payload as Biz);
      }
    },
    onError: (err) => {
      console.log(err.message);
    },
    onSuccess: () => {
      caching();
    },
  });

  const cacheUser = (user_id: string, updatedBiz: Biz) => {
    queryClient.setQueryData<BizUser>(queryKeys.user(), (old: any) => {
      if (!old) return old;

      return {
        ...old,
        biz: old.biz.map((biz: Biz) =>
          biz.id === (updatedBiz as Biz).id ? { ...biz, ...updatedBiz } : biz,
        ),
      };
    });
  };

  return { mutation, caching, cacheUser };
};

export const useBizContactMutation = (biz_id: string, queryKey: QueryKey) => {
  const queryClient = useQueryClient();
  const caching = (res: any) => {
    queryClient.invalidateQueries({ queryKey });
    console.log("caching", queryKey);
  };

  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: {
      action: CRUDAction;
      payload: (BizContact | BizContactPayload)[];
    }) => {
      const url = `/api/biz/${biz_id}/contacts`;
      switch (action) {
        case "post":
          return await queryFn<BizContact[]>(url, {
            method: "POST",
            body: JSON.stringify(payload),
          });
        case "put":
          return await queryFn<BizContact[]>(url, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
      }
    },
    onError: (err) => console.log(err.message),
    onSuccess: caching,
  });

  return { mutation, caching, queryClient };
};

export const useBizSubjectMutation = (biz_id: string, queryKey: QueryKey) => {
  const queryClient = useQueryClient();
  const caching = (res: any) => {
    console.log({ res });
    queryClient.invalidateQueries({ queryKey });
    console.log("caching", queryKey);
  };

  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: {
      action: CRUDAction;
      payload: string[];
    }) => {
      const url = `/api/biz/${biz_id}/subjects`;
      switch (action) {
        case "post":
          return await queryFn<string[]>(url, {
            method: "POST",
            body: JSON.stringify(payload),
          });
        case "put":
          return await queryFn<string[]>(url, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
      }
    },
    onError: (err) => console.log(err.message),
    onSuccess: caching,
  });

  return { mutation, caching, queryClient };
};

export type MutationProps<T, TPayload> = {
  action: CRUDAction;
  payload: TPayload[] | T | (Partial<TPayload> & { id: string }) | string;
};
