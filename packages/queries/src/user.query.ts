import {
  useMutation,
  UseMutationResult,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "./queryKeys.js";
import { LoginBody, LoginResponse, User } from "@evasenglish/contracts";

export const useUserQuery = (queryFn: () => Promise<User>) => {
  const query = useQuery({
    queryKey: queryKeys.user(),
    queryFn,
  });

  return { ...query, user: query.data };
};

export type MutationProps<T = any> = (
  onSuccess?: (res: T) => void,
  onError?: (error: Error) => void,
) => UseMutationResult<unknown, Error, void, unknown>;

export const useUserMutation: MutationProps = (onSuccess, onError) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.user() });
      if (onSuccess) onSuccess(res);
    },
    onError,
  });

  return mutation;
};

export const useUserLoginMutation = (
  mutationFn: (payload: LoginBody) => Promise<LoginResponse>,
  onSuccess?: (data: LoginResponse) => void,
  onError?: (err: Error) => void,
) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.user() });
      if (onSuccess) onSuccess(res);
    },
    onError,
    mutationFn,
  });

  return mutation;
};

export const userSelectQuery =
  "id, created_at, mobile_verified_at, updated_at, mobile, email, name, dob, juso, privacy_agreed_at, terms_agreed_at, biz:user_biz(*, subjects:biz_subject(value), contacts:biz_contact(*))";
