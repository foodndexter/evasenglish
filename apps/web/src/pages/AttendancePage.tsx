import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";

import { attendanceQueries } from "@/lib/queries/attendance.query";

const BIZ_ID = "157c6d26-b540-4b16-8200-f36b090bd368";

export default function AttendancePage() {
  const { data, isPending, isError, refetch } = useQuery(
    attendanceQueries.qr(BIZ_ID),
  );

  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(timer);
  }, []);

  const remaining = data
    ? Math.min(
        data.expiresIn,
        Math.max(0, Math.ceil((data.expiresAt - now) / 1000)),
      )
    : 0;

  const isValid = !!data && remaining > 0;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-950 text-white">
      <h1 className="text-3xl font-bold">에바즈 영어</h1>

      <p className="text-lg text-slate-400">출결 인증 QR 코드</p>

      <div className="flex size-87 items-center justify-center rounded-2xl bg-white p-6">
        {isValid ? (
          <QRCodeSVG
            value={`${import.meta.env.VITE_STUDENT_WEB_URL}/attendance/scan?token=${encodeURIComponent(data.token)}`}
            size={300}
            level="M"
            marginSize={4}
          />
        ) : (
          <span className="text-slate-500">
            {isError
              ? "QR 발급 실패"
              : isPending
                ? "QR 발급 중..."
                : "QR 갱신 중..."}
          </span>
        )}
      </div>

      <span
        className={`text-4xl font-bold tabular-nums ${
          remaining <= 5 ? "text-[magenta]" : "text-teal-400"
        }`}
      >
        00:{String(remaining).padStart(2, "0")}
      </span>

      <div className="h-2 w-80 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all duration-300 ${
            remaining <= 5 ? "bg-[magenta]" : "bg-teal-400"
          }`}
          style={{
            width: `${data ? (remaining / data.expiresIn) * 100 : 0}%`,
          }}
        />
      </div>

      {isError && (
        <button
          onClick={() => refetch()}
          className="rounded-lg bg-slate-700 px-4 py-2"
        >
          다시 시도
        </button>
      )}

      <p className="text-slate-400">학생용 앱에서 QR 코드를 스캔하세요.</p>
    </main>
  );
}
