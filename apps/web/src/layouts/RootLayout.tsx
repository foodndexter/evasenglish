import { Outlet } from "react-router";
import BottomNav from "./BottomNav";
import { twMerge } from "tailwind-merge";

export default function RootLayout() {
  return (
    <main className="min-h-dvh bg-bg-lighter dark:bg-bg-darker dark:text-border-light">
      <button
        className={twMerge(
          "fixed bottom-20 right-2 border rounded-full size-10 cursor-pointer",
        )}
        onClick={() => {
          console.log(document.body.classList.toggle("dark"));
        }}
      >
        dark light
      </button>
      <BottomNav /> <Outlet />
    </main>
  );
}
