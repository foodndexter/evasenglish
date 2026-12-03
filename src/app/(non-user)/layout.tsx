import { Metadata } from "next";

export const metadata: Metadata = {
  title: "슬기롭게 시작하세요",
};

const NonUserLayout = ({ children }: React.PropsWithChildren) => {
  return <div>{children}</div>;
};

export default NonUserLayout;
