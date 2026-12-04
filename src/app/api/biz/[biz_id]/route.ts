export async function GET(req: Request, { params }: NextParams<"biz_id">) {
  const { biz_id } = await params;

  return Response.json({ biz_id });
}

type NextParams<K extends string> = { params: Promise<{ [P in K]: string }> };
