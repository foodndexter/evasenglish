import { apiFetch } from "@/lib/api";
import type { User } from "@evasenglish/contracts";
import { queryKeys } from "@evasenglish/queries";
import { queryOptions } from "@tanstack/react-query";

export const useUser = queryOptions({
  queryKey: queryKeys.user(),
  queryFn: async (): Promise<User> => {
    const res = await apiFetch<{ success: boolean; user: User }>("test", {
      credentials: "include",
    });
    return res.user;
  },
});
