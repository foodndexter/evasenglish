export function extractAttendanceToken(value: string): string {
  const url = new URL(value);

  if (
    url.origin !== process.env.EXPO_PUBLIC_STUDENT_WEB_URL ||
    url.pathname !== "/attendance/scan"
  ) {
    throw new Error("유효하지 않은 출결 QR 코드입니다.");
  }

  const token = url.searchParams.get("token");

  if (!token) {
    throw new Error("출결 인증 토큰이 없습니다.");
  }

  return token;
}
