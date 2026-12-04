"server only";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken } from "./utils/use.jwt";

export async function proxy(req: Request) {
  const cookieStore = await cookies();

  const response = NextResponse.next();

  const accessToken = cookieStore.get("accessToken")?.value;
  if (accessToken) {
    try {
      const decode = verifyToken(accessToken);
      const headers = new Headers(req.headers);

      headers.set("x-user-id", decode.user_id);

      return NextResponse.next({
        request: {
          headers,
        },
      });
    } catch (error) {
      if (error instanceof Error) {
        // console.log(error.message);
        return response;
      }
    }
  }

  return response;
}
