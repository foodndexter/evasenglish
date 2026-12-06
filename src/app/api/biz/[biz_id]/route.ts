import { bizDB, bizSelectQuery } from "@/utils/supabase";

export async function GET(_: Request, { params }: NextParams<"biz_id">) {
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json(
      { message: "Biz id is not provided" },
      { status: 401 },
    );
  const { data, error } = await bizDB
    .select(bizSelectQuery)
    .eq("id", biz_id)
    .maybeSingle();
  if (error) return Response.json({ message: error.message }, { status: 501 });
  if (!data) return Response.json({ message: "No such biz" }, { status: 402 });

  return Response.json(data);
}

export async function PATCH(req: Request, { params }: NextParams<"biz_id">) {
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json(
      { message: "Biz id is not provided" },
      { status: 401 },
    );

  const payload = await req.json();

  const { data, error } = await bizDB
    .update({ ...payload })
    .eq("id", biz_id)
    .select("*")
    .single();

  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}
