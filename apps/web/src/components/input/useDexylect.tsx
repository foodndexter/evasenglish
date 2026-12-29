import { useCallback } from "react";
import useInput from "./useInput";
import type { DexyInputProps, InputPayload } from "./useDexyInput";
import { twMerge } from "tailwind-merge";
import { IoCloseCircle } from "react-icons/io5";

type Props = Omit<InputPayload, "focus" | "focused" | "ref"> &
  React.ComponentProps<"select"> &
  DexyInputProps & {
    data: { value: string; title: string }[];
    placeholder?: string;
    selectClassName?: React.ComponentProps<"div">["className"];
  };

const useDexylect = () => {
  const { focus, focused, ...payload } = useInput<HTMLSelectElement>();

  const Dexylect = useCallback(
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
      selectClassName,
      ResetIcon,
      resetShown = false,
      messageShown,
      onSubmitEditing,
      data,
      placeholder,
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
                className={twMerge(
                  "absolute size-10 text-lightgray dark:text-darkgray flex justify-center items-center top-0 right-0 cursor-pointer hover:opacity-80 active:opacity-50",
                  resetClassName,
                )}
              >
                {ResetIcon ? <ResetIcon /> : <IoCloseCircle />}
              </label>
            )}
            <div
              className={twMerge(
                "flex bg-bg-light dark:bg-bg-dark border rounded  dark:border-border-dark border-border-light cursor-pointer",
                selectClassName,
              )}
            >
              <select
                {...props}
                ref={ref}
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
                  if (onSubmitEditing) onSubmitEditing(e.target.value);
                }}
                className={twMerge(
                  "h-10 outline-none px-2 text-gray focus:text-bg-dark dark:bg-bg-dark dark:text-border-light",
                  props?.className,
                )}
              >
                <option value="">{placeholder ?? "option here"}</option>
                {data?.map(({ value, title }) => (
                  <option key={value} value={value}>
                    {title}
                  </option>
                ))}
              </select>
              <label htmlFor={id} className="w-2" onClick={focus} />
            </div>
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
    [focus],
  );

  return { focus, focused, payload, ...payload, Dexylect };
};

export default useDexylect;
