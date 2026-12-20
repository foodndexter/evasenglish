import { StudentPayload } from "@/types";
import { getSP } from "@/utils/app.router";
import {
  parentDB,
  parentQuery,
  student_lesson_DB,
  student_memo_DB,
  student_organization_DB,
  student_parent_DB,
  studentDB,
  studentMemoQuery,
} from "@/utils/supabase";

export const GET: BizRoute = async (req, { params }) => {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "user id needed" }, { status: 401 });
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json({ message: "biz is needed" }, { status: 402 });

  const p = getSP(req, "page");
  const r = getSP(req, "rows");
  if (!p) return Response.json({ message: "page no need" }, { status: 403 });
  const limit = r ? parseInt(r) : 50;
  const page = parseInt(p);

  const { data, error, count } = await studentDB
    .select("*, user_biz!inner(user_id)", { count: "exact" })
    .eq("user_biz.user_id", user_id)
    .eq("biz_id", biz_id)
    .limit(limit)
    .range((page - 1) * limit, limit * page - 1);

  if (error) return Response.json({ message: error.message }, { status: 501 });

  return Response.json({
    hasNextPage: count ? count - page * limit > 0 : false,
    currentPage: page,
    students: data,
    count,
  });
};

export const POST: BizRoute = async (req, { params }) => {
  const user_id = req.headers.get("x-user-id");
  if (!user_id)
    return Response.json({ message: "user id needed" }, { status: 401 });
  const { biz_id } = await params;
  if (!biz_id)
    return Response.json({ message: "biz is needed" }, { status: 402 });

  const payload = (await req.json()) as ReqBody<StudentPayload[]>;

  const { lessons, memos, parents, schools, ...s } = payload[0];

  const { data, error } = await studentDB
    .insert({ ...s, biz_id })
    .select("id, created_at, updated_at")
    .single();
  if (error) return Response.json({ message: error.message }, { status: 501 });
  const student_id = data.id;

  // parents are mixed up with ones with ids and newly being added ones
  //! insert ps without id

  const newParents = parents
    .filter((p) => !p.id)
    .map(({ id, ...parent }) => parent);

  const parent_ids = parents.filter((p) => p.id);
  //? insert all into students

  const p = await parentDB
    .insert(newParents.map((parent) => ({ ...parent, biz_id })))
    .select(parentQuery);
  if (p.error) {
    await studentDB.delete().eq("id", student_id);
    return Response.json({ message: p.error.message }, { status: 502 });
  }

  p.data.map((parent) => parent_ids.push(parent.id));

  const [lesson, organization, memo, parent] = await Promise.all([
    student_lesson_DB.insert(
      lessons.map(({ id }) => ({ lesson_id: id, student_id })),
    ),
    student_organization_DB.insert(
      schools.map(({ id, description }) => ({
        organization_id: id,
        student_id,
        description,
      })),
    ),
    student_memo_DB
      .insert(
        memos.map((memo) => ({
          ...memo,
          biz_id,
          student_id,
          created_by: user_id,
        })),
      )
      .select(studentMemoQuery),
    student_parent_DB.insert(
      parent_ids.map(({ id }) => ({ parent_id: id, student_id })),
    ),
  ]);

  if (lesson.error || organization.error || memo.error || parent.error) {
    await studentDB.delete().eq("id", student_id);
    return Response.json(
      {
        message:
          lesson.error?.message ??
          organization.error?.message ??
          memo.error?.message ??
          parent.error?.message,
      },
      { status: 503 },
    );
  }

  const final_parents = [...parent_ids, ...p.data];

  const newStudent = {
    ...s,
    ...data,
    lessons,
    schools,
    memos: memo.data,
    parents: final_parents,
  };

  console.log(newStudent);
  return Response.json([newStudent]);
};
