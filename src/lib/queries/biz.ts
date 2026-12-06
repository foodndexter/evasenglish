import {
  QueryKey,
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { getBizCRUDfn } from "./lessons";
import { CRUDAction } from "./user";
import { Biz, BizPayload, BizUser } from "@/types";
import queryKeys from "./queryKeys";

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
    onSuccess: (data) => {
      console.log(data);
      caching();
      console.log("cached");
    },
  });

  const cacheUser = (user_id: string, updatedBiz: Biz) => {
    queryClient.setQueryData<BizUser>(
      queryKeys.user.own(user_id).queryKey,
      (old: any) => {
        if (!old) return old;

        return {
          ...old,
          biz: old.biz.map((biz: Biz) =>
            biz.id === (updatedBiz as Biz).id ? { ...biz, ...updatedBiz } : biz,
          ),
        };
      },
    );
  };

  return { mutation, caching, cacheUser };
};

export type MutationProps<T, TPayload> = {
  action: CRUDAction;
  payload: TPayload[] | T | (Partial<TPayload> & { id: string }) | string;
};
