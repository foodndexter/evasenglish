import { BizUser } from "@/types";
import { loginSelectQuery, userDB } from "@/utils/supabase";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { headers } from "next/headers";
import Settings from "./Settings";
import { redirect } from "next/navigation";

const SettingsPage = async () => {
  const queryClient = new QueryClient();

  const user_id = (await headers()).get("x-user-id");

  await queryClient.query({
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
  if (!user_id) return redirect("/login");
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Settings user_id={user_id!} />
    </HydrationBoundary>
  );
};

export default SettingsPage;
