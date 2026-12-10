import { LessonPayload } from "@/types";
import { lessonDB } from "@/utils/supabase";

export async function GET(req: Request, { params }: NextParams) {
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
    .eq("biz_id", biz_id)
    .eq("user_biz.user_id", user_id);

  // const l = await lessonDB.select('*').eq('')
  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}

export async function POST(req: Request, { params }: NextParams) {
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json(
      { message: "Biz id is not provided " },
      { status: 401 },
    );
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "Not a user" }, { status: 401 });

  const lessons = await req.json();

  const { data, error } = await lessonDB
    .insert(lessons.map((lesson: LessonPayload) => ({ ...lesson, biz_id })))
    .select("*");
  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}
