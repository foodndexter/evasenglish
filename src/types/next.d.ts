type ids = "biz_id" | "lesson_id";

type NextParams<K extends string = ids> = {
  params: Promise<{ [P in K]: string }>;
};

type BizRoute = (req: Request, param: NextParams) => Promise<Response>;

type ReqBody<T> = T;

type StudentReqPayload = {
  page: number;
  numOfRows: number;
};
