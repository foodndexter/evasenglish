import { bizDB, lessonDB } from "@/utils/supabase";

export async function DELETE(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");
  const { biz_id, lesson_id } = await params;

  const biz = await bizDB
    .select("id")
    .match({ id: biz_id, user_id })
    .maybeSingle();
  if (biz.error)
    return Response.json({ message: biz.error.message }, { status: 401 });
  if (!biz.data)
    return Response.json({ message: "No such biz" }, { status: 402 });

  const { error } = await lessonDB
    .delete()
    .eq("biz_id", biz_id)
    .eq("id", lesson_id);

  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json({ success: true });
}

export async function PUT(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");
  const { biz_id, lesson_id } = await params;

  const biz = await bizDB
    .select("id")
    .match({ id: biz_id, user_id })
    .maybeSingle();
  if (biz.error)
    return Response.json({ message: biz.error.message }, { status: 401 });
  if (!biz.data)
    return Response.json({ message: "No such biz" }, { status: 402 });

  const { user_biz, ...newLesson } = await req.json();

  const { data, error } = await lessonDB
    .update(newLesson)
    .eq("id", lesson_id)
    .select("*")
    .single();
  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}
