import { bizContactDB, bizDB, bizSubjectDB } from "@/utils/supabase";

//! GET User's own biz
export async function GET(req: Request) {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "Not a user" }, { status: 401 });
  const { data, error } = await bizDB
    .select("*, subjects:biz_subject(value)")
    .eq("user_id", user_id);
  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json(data);
}

export async function POST(req: Request) {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "Not a user" }, { status: 401 });
  const { subjects, contacts, ...payload } = await req.json();
  const { data, error } = await bizDB
    .insert({ ...payload, user_id })
    .select("*")
    .single();
  if (error) return Response.json({ message: error.message }, { status: 501 });
  const [sub, contact] = await Promise.all([
    bizSubjectDB
      .insert(subjects.map((sub: string) => ({ value: sub })))
      .select("*"),
    bizContactDB
      .insert(contacts.map((contact: any) => ({ value: contact })))
      .select("*"),
  ]);

  if (sub.error || contact.error) {
    await bizDB.delete().eq("id", data.id);
    return Response.json(
      { message: sub.error?.message ?? contact.error?.message },
      { status: 502 },
    );
  }

  console.log(sub.data, contact.data, data);

  await bizDB.delete().eq("id", data.id);

  return Response.json({ message: "testing..." });
}
