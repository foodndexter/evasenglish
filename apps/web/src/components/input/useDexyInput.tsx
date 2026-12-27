import { useCallback } from "react";
import useInput, { type InputInitialValue } from "./useInput";
import { twMerge } from "tailwind-merge";
import type { IconType } from "react-icons";
import { IoCloseCircle } from "react-icons/io5";

export type InputPayload = {
  ref: React.RefObject<HTMLInputElement | null>;
  focus: () => void;
  id: string;
  focused: boolean;
  setFocused: React.Dispatch<React.SetStateAction<boolean>>;
  value: string;
  setValue: React.Dispatch<React.SetStateAction<string>>;
  message: string | null;
};

export type DexyInputProps = {
  labelComponent?: React.ReactNode;
  ResetIcon?: IconType;
  labelClassName?: React.ComponentProps<"label">["className"];
  resetClassName?: React.ComponentProps<"label">["className"];
  messageClassName?: React.ComponentProps<"label">["className"];
  containerClassName?: React.ComponentProps<"div">["className"];
  warpperClassName?: React.ComponentProps<"div">["className"];
  message?: string | null;
  resetShown?: boolean;
  messageShown?: boolean;
  onSubmitEditing?: (value: string) => void;
};

export type Props = Omit<InputPayload, "focus" | "focused"> &
  React.ComponentProps<"input"> &
  DexyInputProps;

const useDexyInput = (p?: InputInitialValue) => {
  const { focus, focused, ...payload } = useInput(p);

  const TextInput = useCallback(
    ({
      id,
      ref,
      setFocused,
      setValue,
      value,
      labelComponent,
      labelClassName,
      message,
      resetClassName,
      messageClassName,
      containerClassName,
      warpperClassName,
      ResetIcon,
      resetShown = true,
      messageShown,
      onSubmitEditing,
      ...props
    }: Props) => {
      return (
        <div className={twMerge("space-y-1", containerClassName)}>
          {labelComponent && (
            <label
              htmlFor={id}
              className={twMerge("text-xs text-gray", labelClassName)}
            >
              {labelComponent}
            </label>
          )}
          <div className={twMerge("relative flex flex-col", warpperClassName)}>
            {resetShown && (
              <label
                htmlFor={id}
                onClick={() => setValue("")}
                className={twMerge(
                  "absolute size-10 text-lightgray dark:text-darkgray flex justify-center items-center top-0 right-0 cursor-pointer hover:opacity-80 active:opacity-50",
                  resetClassName,
                )}
              >
                {ResetIcon ? <ResetIcon /> : <IoCloseCircle />}
              </label>
            )}
            <input
              {...props}
              ref={ref}
              type={props?.type ?? "text"}
              id={id}
              value={value}
              onFocus={(e) => {
                if (props.onFocus) props.onFocus(e);
                setFocused(true);
              }}
              onBlur={(e) => {
                if (props.onBlur) props.onBlur(e);
                setFocused(false);
              }}
              onChange={(e) => {
                if (props.onChange) props.onChange(e);
                setValue(e.target.value);
              }}
              onKeyDown={(e) => {
                const key = e.key;
                if (key === "Enter" || key === "Tab") {
                  console.log("onSubmitEditing...");
                  if (onSubmitEditing) onSubmitEditing(value);
                }
                if (key === "Escape") {
                  console.log("blur out");
                }
              }}
              className={twMerge(
                "h-10 border rounded outline-none dark:border-border-dark border-border-light focus:border-primary px-2 bg-bg-light text-gray focus:text-bg-dark dark:focus:text-border-light dark:bg-bg-darker",
                // "focus:bg-transparent",
                props?.className,
              )}
            />
          </div>
          {messageShown && message && (
            <label
              htmlFor={id}
              className={twMerge("text-xs text-red-500", messageClassName)}
            >
              {message}
            </label>
          )}
        </div>
      );
    },
    [],
  );

  return {
    TextInput,
    payload,
    ...payload,
    focus,
    focused,
  };
};

export default useDexyInput;
