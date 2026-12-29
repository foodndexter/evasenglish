import { Routes, Route } from "react-router";

import RootLayout from "@/layouts/RootLayout";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import AttendancePage from "@/pages/AttendancePage";
import AttendanceScanPage from "@/pages/AttendanceScanPage";
import {
  LostAndFoundPage,
  RegisterPage,
  LoginPage,
  SettingPage,
  ListPage,
} from "./pages";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "./utils/queries";
import { Spinner } from "./components";
import { useBizStore } from "./stores";
import { useEffect } from "react";

export default function App() {
  const { data, isPending, error } = useQuery(useUser);

  useEffect(() => {
    const fn = () => {
      if (data && data.biz.length > 0) {
        useBizStore.getState().setBiz(data.biz[0]);
      }
    };
    fn();
    return () => {
      fn();
    };
  }, [data]);

  if (isPending) {
    return (
      <div className="h-dvh w-dvw flex items-center justify-center gap-2 animate-pulse">
        <Spinner className="text-2xl text-primary animate-pulse" />
        <p className="animate-pulse">App initializing...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="h-dvh w-dvw flex items-center justify-center gap-2 ">
        Error: {error?.message}
      </div>
    );
  }
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/">
          <Route index element={<HomePage />} />

          {!data ? (
            <Route path="auth">
              <Route index element={<LoginPage user={data} />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="lost&found" element={<LostAndFoundPage />} />
            </Route>
          ) : (
            <>
              <Route path="attendance">
                <Route index element={<AttendancePage />} />
                <Route path="scan" element={<AttendanceScanPage />} />
              </Route>
              <Route path="settings">
                <Route index element={<SettingPage {...data} />} />
                <Route path="biz" element={<SettingPage {...data} />} />
              </Route>
              <Route path="lists">
                <Route index element={<ListPage data={data.biz} />} />
              </Route>
            </>
          )}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
