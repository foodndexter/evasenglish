import Button from "@/components/DexyButton";
import type { User } from "@evasenglish/contracts";
import { useCallback } from "react";
import { IoLogOutOutline } from "react-icons/io5";

const SettingPage = (user: User) => {
  const handleLogout = useCallback(() => alert("logout"), []);
  return (
    <div className="grid medium:grid-cols-2 md-mobile:grid-cols-3 gap-2 p-2">
      <Button className="h-10 justify-between">
        App Version <span>0.0.1</span>
      </Button>
      <Button className="h-10 justify-between" onClick={handleLogout}>
        로그아웃 <IoLogOutOutline />
      </Button>
    </div>
  );
};

export default SettingPage;
