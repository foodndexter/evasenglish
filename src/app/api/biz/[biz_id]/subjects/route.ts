import { bizSubjectDB } from "@/utils/supabase";

export async function POST(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");

  const { biz_id } = await params;

  const subjects = (await req.json()) as string[];

  const { error } = await bizSubjectDB.insert(
    subjects.map((subject) => ({ value: subject, biz_id })),
  );
  if (error) return Response.json({ message: error.message }, { status: 501 });
  return Response.json(subjects);
}

export async function PUT(req: Request, { params }: NextParams) {
  const user_id = req.headers.get("x-user-id");

  const { biz_id } = await params;

  const subjects = (await req.json()) as string[];

  await bizSubjectDB.delete().eq("biz_id", biz_id);
  if (subjects.length > 0) {
    const { error } = await bizSubjectDB.insert(
      subjects.map((subject) => ({ value: subject, biz_id })),
    );
    if (error)
      return Response.json({ message: error.message }, { status: 501 });
  }
  return Response.json(subjects);
}
