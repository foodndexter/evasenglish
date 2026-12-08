import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./queryKeys";
import { BizData, queryFn } from "./biz";
import { BizUser } from "@/types";

export const userQuery = () =>
  queryOptions({
    queryKey: queryKeys.user(),
    queryFn: async () => await queryFn<BizUser>("/api/auth"),
  });

export const bizQuery = (biz_id: string) =>
  queryOptions({
    queryKey: queryKeys.biz(biz_id),
    queryFn: async () => await queryFn<BizData>(`/api/biz/${biz_id}/all`),
  });
