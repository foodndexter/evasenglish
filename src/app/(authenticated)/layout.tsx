import { Metadata } from "next";
import { Suspense } from "react";
import AuthProvider from "./AuthProvider";

export const metadata: Metadata = {
  title: "슬기로운 학원장 생활",
};
const AuthenticatedLayout = async ({ children }: React.PropsWithChildren) => {
  return (
    <Suspense fallback={<>...Loading</>}>
      <AuthProvider>{children}</AuthProvider>
    </Suspense>
  );
};

export default AuthenticatedLayout;
