import { Admin } from "@/components/features/page";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

const ListPage = async () => {
  const user_id = (await headers()).get("x-user-id");
  if (!user_id) return redirect("/login");
  return (
    <Suspense fallback={<>loaindg...</>}>
      <main>
        <Admin user_id={user_id} />
      </main>
    </Suspense>
  );
};

export default ListPage;
