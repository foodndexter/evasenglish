import { BizContactSort } from "@/types";
import { bizContactDB } from "@/utils/supabase";

export async function PUT(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");
  const { biz_id } = await params;

  const contacts = await req.json();

  await bizContactDB.delete().eq("biz_id", biz_id);
  if (contacts.length > 0) {
    const { error } = await bizContactDB.insert(
      contacts.map(
        ({ value, sort }: { value: string; sort: BizContactSort }) => ({
          value,
          sort,
          biz_id,
        }),
      ),
    );

    if (error)
      return Response.json({ message: error.message }, { status: 501 });
  }
  return Response.json(contacts);
}
