import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";

import { attendanceQueries } from "@/lib/queries/attendance.query";
import Button from "@/components/DexyButton";
import { IoHome, IoSettings } from "react-icons/io5";
import { useModal } from "@/components/hooks";
import { useNavigate } from "react-router";
import { useBizStore } from "@/stores";
import { BizSelectModal } from "@/components/features/modals";

const BIZ_ID = "157c6d26-b540-4b16-8200-f36b090bd368";

export default function AttendancePage() {
  const { biz } = useBizStore();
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

  const Setting = useModal();

  const navi = useNavigate();
  const homeHandler = useCallback(() => {
    if (!biz) return;
    const password = prompt("관리자 핀번호를 입력해주세요.");
    if (password !== biz.pin_code) {
      return alert("인증번호가 틀립니다.");
    }
    navi("/");
  }, [navi, biz]);

  const settingHandler = useCallback(() => {
    if (!biz) return;
    const password = prompt("관리자 핀번호를 입력해주세요.");
    if (password !== biz.pin_code) {
      return alert("인증번호가 틀립니다.");
    }
    Setting.turnOn();
  }, [Setting, biz]);

  return biz ? (
    <div className="bg-slate-950 text-border-light h-dvh flex flex-col">
      <div className="flex py-1 justify-end max-w-225 w-full">
        <Button className="bg-transparent" onClick={homeHandler}>
          <IoHome />
        </Button>
        <Button className="bg-transparent" onClick={settingHandler}>
          <IoSettings />
        </Button>
        <Setting.Modal>
          <BizSelectModal closeFn={Setting.turnOff} />
        </Setting.Modal>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">{biz.name}</h1>

        <p className="text-lg text-slate-400">출결 인증 QR 코드</p>

        <div className="flex size-40 medium:size-60 md-mobile:size-80 items-center justify-center rounded-2xl bg-white p-5">
          {isValid ? (
            <QRCodeSVG
              value={`${import.meta.env.VITE_STUDENT_WEB_URL}/attendance/scan?token=${encodeURIComponent(data.token)}`}
              level="M"
              marginSize={4}
              className="size-40 medium:size-60 md-mobile:size-80"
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

        <div className="h-2 w-40 medium:w-60 md-mobile:w-80 overflow-hidden rounded-full bg-slate-800">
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
      </div>
    </div>
  ) : (
    <h1>Select Biz</h1>
  );
}
