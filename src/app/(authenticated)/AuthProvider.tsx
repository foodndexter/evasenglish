import { loginSelectQuery, userDB } from "@/utils/supabase";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { headers } from "next/headers";

const AuthProvider = async ({ children }: React.PropsWithChildren) => {
  const queryClient = new QueryClient();

  const user_id = (await headers()).get("x-user-id");
  //! cache user
  await queryClient.query({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        if (!user_id) throw new Error("Need to login");
        const { data, error } = await userDB
          .select(loginSelectQuery)
          .eq("id", user_id)
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (!data) throw new Error("No such user");
        return {
          ...data,
          biz: data.biz.map((b) => ({
            ...b,
            subjects: b.subjects.map(({ value }: { value: string }) => value),
          })),
        };
      } catch (error) {
        if (error instanceof Error) {
          console.log(error.message);
        }
        return null;
      }
    },
  });

  //! second query
  // await queryClient.query({
  //   queryKey: [user_id, "user"],
  //   queryFn: async () => {
  //     if (!user_id) throw new Error("Need to login");
  //     const { data, error } = await userDB
  //       .select(loginSelectQuery)
  //       .eq("id", user_id)
  //       .maybeSingle();
  //     if (error) throw new Error(error.message);
  //     if (!data) throw new Error("No such user");
  //     return data;
  //   },
  // });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {children}
    </HydrationBoundary>
  );
};

export default AuthProvider;
