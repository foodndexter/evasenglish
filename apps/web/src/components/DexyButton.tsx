import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { Spinner } from "./input";

type Props = ComponentProps<"button"> & { primary?: boolean };
const Button = ({ primary, ...props }: Props) => {
  return (
    <button
      {...props}
      type={props?.type ?? "button"}
      className={twMerge(
        "flex items-center justify-center dark:bg-bg-dark bg-bg-light p-1 rounded px-2 gap-1 text-sm cursor-pointer hover:opacity-80 active:opacity-50 outline-none",
        primary && "bg-primary text-border-light",
        props?.className,
      )}
    >
      {props?.disabled && <Spinner />}
      {props?.children}
    </button>
  );
};

export default Button;
