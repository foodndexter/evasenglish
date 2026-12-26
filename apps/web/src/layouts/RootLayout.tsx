import { Outlet } from "react-router";
import BottomNav from "./BottomNav";

export default function RootLayout() {
  return (
    <div className="min-h-dvh bg-zinc-50">
      <BottomNav /> <Outlet />
    </div>
  );
}
