import { bizContactDB } from "@/utils/supabase";

export async function POST(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");
  const { biz_id } = await req.json();

  const contacts = await req.json();

  const { data, error } = await bizContactDB.insert();
}
