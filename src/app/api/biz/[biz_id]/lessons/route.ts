import { lessonDB } from "@/utils/supabase";

export async function GET(req: Request, { params }: NextParams<"biz_id">) {
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json(
      { message: "Biz id is not provided " },
      { status: 401 },
    );
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "Not a user" }, { status: 401 });

  const { data, error } = await lessonDB
    .select("*, user_biz!inner(user_id)")
    .eq("id", biz_id)
    .eq("user_biz.user_id", user_id);
  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}
