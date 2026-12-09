import { organizationDB } from "@/utils/supabase";

export async function GET(req: Request, { params }: NextParams) {
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json({ message: "Biz is not provided" }, { status: 401 });
  const { data, error } = await organizationDB.select("*").eq("biz_id", biz_id);
  if (error) return Response.json({ message: error.message }, { status: 501 });
  return Response.json(data);
}
