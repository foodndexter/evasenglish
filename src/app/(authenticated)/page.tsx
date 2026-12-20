import { Home } from "@/components/features/page";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const HomePage = async () => {
  const user_id = (await headers()).get("x-user-id");
  if (!user_id) return redirect("/login");
  return (
    <main className="space-y-2">
      <Home user_id={user_id} />
    </main>
  );
};

export default HomePage;
