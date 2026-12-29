import { useUser } from "@/utils/queries";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, type ComponentProps } from "react";
import type { IconType } from "react-icons";
import {
  AiOutlineHome,
  AiOutlineSearch,
  AiOutlineSetting,
  AiOutlineUser,
  AiOutlineUserAdd,
} from "react-icons/ai";
import {
  IoCardOutline,
  IoFileTrayFullOutline,
  IoHomeOutline,
  IoQrCodeOutline,
} from "react-icons/io5";
import { useLocation, useNavigate } from "react-router";
import { twMerge } from "tailwind-merge";

type Menu = {
  Icon: IconType;
  FocusedIcon: IconType;
  name: string;
  href: string;
};
const BottomNav = () => {
  const { data: user } = useQuery(useUser);

  const menus = useMemo<Menu[]>(() => {
    if (!user) {
      return [
        {
          Icon: AiOutlineHome,
          FocusedIcon: AiOutlineHome,
          name: "홈",
          href: "/",
        },
        {
          Icon: AiOutlineUser,
          FocusedIcon: AiOutlineUser,
          name: "로그인",
          href: "/auth",
        },
        {
          Icon: AiOutlineUserAdd,
          FocusedIcon: AiOutlineUserAdd,
          name: "회원가입",
          href: "/auth/register",
        },
        {
          Icon: AiOutlineSearch,
          FocusedIcon: AiOutlineSearch,
          name: "계정찾기",
          href: "/auth/lost&found",
        },
      ];
    }
    return [
      {
        Icon: IoHomeOutline,
        FocusedIcon: IoHomeOutline,
        name: "홈",
        href: "/",
      },
      {
        Icon: IoQrCodeOutline,
        FocusedIcon: IoQrCodeOutline,
        name: "출결관리",
        href: "/attendance",
      },
      {
        Icon: IoCardOutline,
        FocusedIcon: IoCardOutline,
        name: "결제관리",
        href: "/payments",
      },
      {
        Icon: IoFileTrayFullOutline,
        FocusedIcon: IoFileTrayFullOutline,
        name: "목록관리",
        href: "/lists",
      },
      {
        Icon: AiOutlineSetting,
        FocusedIcon: AiOutlineSetting,
        name: "환경설정",
        href: "/settings",
      },
    ];
  }, [user]);
  const navi = useNavigate();
  const { pathname } = useLocation();
  const Link = useCallback(
    ({
      Icon,
      FocusedIcon,
      name,
      href,
      ...props
    }: ComponentProps<"button"> & Menu) => {
      const focused =
        href === "/" ? href === pathname : pathname.includes(href);
      const onClick = () => {
        // return console.log(pathname, href);
        if (!focused) return navi(href);
      };
      return (
        <button
          {...props}
          className={twMerge(
            "flex-1 flex flex-col items-center gap-1 py-2 cursor-pointer hover:bg-bg-light md-mobile:hover:bg-transparent dark:hover:bg-bg-dark",
            focused && "text-primary",
            props?.className,
          )}
          onClick={onClick}
        >
          <div className="size-10 md-mobile:size-12 border bordered rounded-lg flex items-center justify-center bg-white dark:bg-bg-dark">
            {focused ? <FocusedIcon /> : <Icon />}
          </div>
          <p className="text-xs">{name} </p>
        </button>
      );
    },
    [navi, pathname],
  );
  console.log(pathname);
  return (
    !pathname.includes("attendance") && (
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 border-t w-full max-w-225 bordered flex md-mobile:p-2 justify-center md-mobile:gap-2 md-mobile:bottom-2 md-mobile:w-auto md-mobile:rounded-xl md-mobile:border  bg-white/80 dark:bg-black/80 backdrop-blur-xs z-10 md-mobile:px-4">
        {menus.map((menu, i) => (
          <Link key={i} {...menu} />
        ))}
      </nav>
    )
  );
};

export default BottomNav;
