import { bizDB } from "@/utils/supabase";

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

  const { data, error } = await bizDB
    .select(
      "*, lessons:biz_lesson(*), organizations:biz_organization(*), parents:biz_parent(*), subjects:biz_subject(value), contacts:biz_contact(value)",
    )
    .eq("id", biz_id)
    .eq("user_id", user_id)
    .maybeSingle();
  if (error) return Response.json({ message: error.message }, { status: 501 });
  if (!data) return Response.json({ message: "No such biz" }, { status: 402 });

  return Response.json(data);
}
