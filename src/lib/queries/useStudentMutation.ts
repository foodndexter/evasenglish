import { MutationProps, queryFn } from "./biz";
import { Biz, Student, StudentPayload } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import queryKeys from "./queryKeys";

export default function useStudentMutation(biz: Biz) {
  const queryKey = queryKeys.students(biz.id);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({
      action,
      payload,
    }: MutationProps<Student, StudentPayload>) => {
      const url = `/api/biz/${biz.id}/students`;
      switch (action) {
        case "post":
          return await queryFn(url, {
            method: "POST",
            body: JSON.stringify(payload),
          });
      }
    },
    onError: (err) => console.log(err.message),
    onSuccess: async (res) => {
      console.log(res);
      await queryClient.invalidateQueries({ queryKey });
    },
  });
  return mutation;
}
