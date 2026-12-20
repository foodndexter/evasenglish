import { ParentPayload } from "@/types";
import { parentDB } from "@/utils/supabase";

export const GET: BizRoute = async (req, { params }) => {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json(
      { message: "user id is not provided" },
      { status: 401 },
    );
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json({ message: "Biz is not provided" }, { status: 401 });

  const { data, error } = await parentDB
    .select("*, user_biz!inner(user_id)")
    .eq("biz_id", biz_id)
    .eq("user_biz.user_id", user_id);

  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
};

export const POST: BizRoute = async (req, { params }) => {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json(
      { message: "user id is not provided" },
      { status: 401 },
    );
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json({ message: "Biz is not provided" }, { status: 401 });

  const body = (await req.json()) as ReqBody<ParentPayload[]>;

  const payload = body[0];
  const { data, error } = await parentDB
    .insert({ ...payload, biz_id })
    .select("*")
    .single();
  if (error) return Response.json({ message: error.message }, { status: 501 });
  if (payload.studentIds.length > 0) {
  }

  return Response.json({ message: "testing" }, { status: 502 });
};
