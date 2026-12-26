import type { ComponentProps } from "react";
import { CgSpinner } from "react-icons/cg";
import { twMerge } from "tailwind-merge";

const Spinner = (props: ComponentProps<"svg">) => (
  <CgSpinner {...props} className={twMerge(props?.className, "animate-spin")} />
);

export default Spinner;
