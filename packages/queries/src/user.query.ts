import {
  useMutation,
  UseMutationResult,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "./queryKeys.js";
import { User } from "@evasenglish/contracts";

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
