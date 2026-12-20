import { Biz, Parent, ParentPayload } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MutationProps, queryFn } from "./biz";
import queryKeys from "./queryKeys";

const useParentQuery = (biz: Biz) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: MutationProps<Parent, ParentPayload>) => {
      const url = `/api/biz/${biz.id}/parents`;
      switch (action) {
        case "post":
          return await queryFn(url, {
            method: "POST",
            body: JSON.stringify(payload),
          });
        case "put":
          return await queryFn(`${url}/${(payload as Parent).id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
        case "delete":
          return await queryFn(`${url}/${payload}`, { method: "DELETE" });
      }
    },
    onError: (err) => console.log(err.message),
    onSuccess: async (res) => {
      const queryKey = queryKeys.parents(biz.id);
      console.log(res, queryKey);
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  return mutation;
};

export default useParentQuery;
