import { Routes, Route } from "react-router";

import RootLayout from "@/layouts/RootLayout";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import AttendancePage from "@/pages/AttendancePage";
import AttendanceScanPage from "@/pages/AttendanceScanPage";
import { LostAndFoundPage, RegisterPage, LoginPage } from "./pages";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/">
          <Route index element={<HomePage />} />
          <Route path="attendance">
            <Route index element={<AttendancePage />} />
            <Route path="scan" element={<AttendanceScanPage />} />
          </Route>

          <Route path="auth">
            <Route index element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="lost&found" element={<LostAndFoundPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
