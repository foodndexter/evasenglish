import { useSearchParams } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { getCurrentLocation } from "@/lib/geolocation";
import { useState } from "react";
import type { AttendanceVerify } from "@evasenglish/contracts";

const STUDENT_ID = "2680dc99-e4b4-4145-a5de-0042ddbde250";

type AttendanceResult = {
  success: boolean;
  student_id: string;
  biz_id: string;
  verifiedAt: string;
};

export default function AttendanceScanPage() {
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [params] = useSearchParams();
  const token = params.get("token");

  const { mutate, isPending, isSuccess, isError, error } = useMutation({
    mutationFn: (body: AttendanceVerify) =>
      apiFetch<AttendanceResult>("/attendance/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }),
  });

  const handleVerify = async () => {
    if (!token || isLocating || isPending || isSuccess) return;

    setIsLocating(true);
    setLocationError(null);

    try {
      const { coords, timestamp } = await getCurrentLocation();

      mutate({
        qrToken: token,
        student_id: STUDENT_ID,
        location: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          timestamp,
        },
      });
    } catch {
      setLocationError("위치 정보를 가져올 수 없습니다.");
    } finally {
      setIsLocating(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">에바즈 영어</h1>

      <p>출결 인증</p>

      {!token && <p className="text-red-500">유효하지 않은 QR 코드입니다.</p>}

      <button
        onClick={handleVerify}
        disabled={isLocating || isPending}
        className="w-full max-w-sm rounded-xl bg-blue-600 p-4 font-bold text-white disabled:opacity-50"
      >
        {isLocating
          ? "위치 확인 중..."
          : isPending
            ? "출결 인증 중..."
            : "출결 인증하기"}
      </button>

      {locationError && <p className="text-red-500">{locationError}</p>}
    </main>
  );
}
