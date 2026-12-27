import { useCallback, useMemo, type ComponentProps } from "react";
import type { IconType } from "react-icons";
import {
  AiFillAccountBook,
  AiFillHome,
  AiOutlineHome,
  AiOutlineQrcode,
  AiOutlineSearch,
  AiOutlineUser,
  AiOutlineUserAdd,
} from "react-icons/ai";
import { useLocation, useNavigate } from "react-router";
import { twMerge } from "tailwind-merge";

type Menu = {
  Icon: IconType;
  FocusedIcon: IconType;
  name: string;
  href: string;
};
const BottomNav = () => {
  const user = null;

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
        Icon: AiOutlineHome,
        FocusedIcon: AiOutlineHome,
        name: "홈",
        href: "/",
      },
      {
        Icon: AiOutlineQrcode,
        FocusedIcon: AiOutlineQrcode,
        name: "출결관리",
        href: "/attendance",
      },
      {
        Icon: AiFillAccountBook,
        FocusedIcon: AiFillHome,
        name: "결제관리",
        href: "/payments",
      },
      {
        Icon: AiFillAccountBook,
        FocusedIcon: AiFillHome,
        name: "목록관리",
        href: "/lists",
      },
      {
        Icon: AiFillAccountBook,
        FocusedIcon: AiFillHome,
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
      const focused = href === pathname;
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
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 border-t w-full max-w-225 bordered flex md-mobile:p-2 justify-center md-mobile:gap-2 md-mobile:bottom-2 md-mobile:w-auto md-mobile:rounded-xl md-mobile:border  bg-white/80 dark:bg-black/80 backdrop-blur-xs z-50">
      {menus.map((menu, i) => (
        <Link key={i} {...menu} />
      ))}
    </nav>
  );
};

export default BottomNav;
