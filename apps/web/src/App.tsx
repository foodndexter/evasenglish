import { Routes, Route } from "react-router";

import RootLayout from "@/layouts/RootLayout";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import AttendancePage from "@/pages/AttendancePage";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/">
          <Route index element={<HomePage />} />
          <Route path="attendance" element={<AttendancePage />} />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
