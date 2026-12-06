import { Home } from "@/components/features/page";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const HomePage = async () => {
  const user_id = (await headers()).get("x-user-id");
  if (!user_id) return redirect("/login");
  return <Home user_id={user_id} />;
};

export default HomePage;
