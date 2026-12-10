import { queryOptions } from "@tanstack/react-query";
import queryKeys from "./queryKeys";
import { BizData, queryFn } from "./biz";
import { BizUser, Lesson, Organization, Parent, Student } from "@/types";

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

export const lessonQuery = (biz_id: string) =>
  queryOptions({
    queryKey: queryKeys.lessons(biz_id),
    queryFn: async () => await queryFn<Lesson[]>(`/api/biz/${biz_id}/lessons`),
  });

export const organizationQuery = (biz_id: string) =>
  queryOptions({
    queryKey: queryKeys.organizations(biz_id),
    queryFn: async () =>
      await queryFn<Organization[]>(`/api/biz/${biz_id}/organizations`),
  });
export const parentQuery = (biz_id: string) =>
  queryOptions({
    queryKey: queryKeys.parents(biz_id),
    queryFn: async () => await queryFn<Parent[]>(`/api/biz/${biz_id}/parents`),
  });
export const studentQuery = (biz_id: string) =>
  queryOptions({
    queryKey: queryKeys.students(biz_id),
    queryFn: async () =>
      await queryFn<Student[]>(`/api/biz/${biz_id}/students`),
  });
