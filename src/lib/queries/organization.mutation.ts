import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MutationProps, queryFn } from "./biz";
import { Biz, Organization, OrganizationPayload } from "@/types";
import queryKeys from "./queryKeys";

const useOrganizationMutation = (biz: Biz) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: MutationProps<Organization, OrganizationPayload>) => {
      const url = `/api/biz/${biz.id}/organizations`;
      switch (action) {
        case "post":
          return await queryFn(url, {
            method: "POST",
            body: JSON.stringify(payload),
          });

        case "put":
          return await queryFn(`${url}/${(payload as Organization).id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          });
      }
    },
    onError: (err) => console.log(err),
    onSuccess: async (res) => {
      const queryKey = queryKeys.organizations(biz.id);
      console.log(res, queryKey);
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  return mutation;
};

export default useOrganizationMutation;
