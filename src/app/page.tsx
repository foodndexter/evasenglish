import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Home from "./Home";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { BizUser } from "@/types";
import { loginSelectQuery, userDB } from "@/utils/supabase";

const HomePage = async () => {
  const user_id = (await headers()).get("x-user-id");
  const queryClient = new QueryClient();
  if (!user_id) {
    return redirect("/login");
  }

  queryClient.query({
    queryKey: [user_id, "user"],
    queryFn: async (): Promise<BizUser> => {
      const { data, error } = await userDB
        .select(loginSelectQuery)
        .eq("id", user_id)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!data) throw new Error("Not a user!");

      return data as BizUser;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Home />
    </HydrationBoundary>
  );
};

export default HomePage;
