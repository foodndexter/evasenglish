import { useCallback, useEffect, type ComponentProps } from "react";
import useToggle from "./useToggle";
import { twMerge } from "tailwind-merge";

type Props = {
  containerClassName?: ComponentProps<"div">["className"];
  shadowClassName?: ComponentProps<"span">["className"];
} & ComponentProps<"div">;
const useModal = () => {
  const { handler, toggled, turnOff, turnOn, setToggled } = useToggle();
  const ModalBase = useCallback(
    ({
      title,
      onClose,
      ...props
    }: ComponentProps<"section"> & {
      title: string;
      onClose?: (closeFn: () => void) => void;
    }) => {
      const closeHandler = () => {
        if (onClose) return onClose(turnOff);
        turnOff();
      };
      return (
        <div className="border bordered rounded-lg bg-bg-light dark:bg-bg-darker overflow-hidden mt-5 md-mobile:mt-0">
          <section className="border-b bordered p-2 flex min-w-50">
            <label htmlFor="close" className="flex-1">
              {title}
            </label>
            <button
              id="close"
              onClick={closeHandler}
              className="size-6 items-center justify-center flex cursor-pointer hover:opacity-80 active:opacity-50"
            >
              <span className="size-3 rounded-full bg-red-500 block border-2 border-red-400" />
            </button>
          </section>
          <section
            {...props}
            className={twMerge(
              "max-h-[66vh] overflow-y-auto p-2",
              props?.className,
            )}
          />
        </div>
      );
    },
    [turnOff],
  );

  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === "Escape" && turnOff();

    document.addEventListener("keydown", fn);

    return () => {
      document.removeEventListener("keydown", fn);
    };
  }, [turnOff]);

  const Modal = useCallback(
    ({ containerClassName, shadowClassName, ...props }: Props) => {
      return (
        toggled && (
          <div
            className={twMerge(
              "fixed top-0 left-0 w-dvw h-dvh z-11 md-mobile:items-center flex justify-center",
              containerClassName,
            )}
          >
            <div
              {...props}
              className={twMerge(
                "emerge-from-top relative z-1",
                toggled && "mt-0",
                props?.className,
              )}
            />
            <span
              className={twMerge(
                "absolute size-full bg-black/3 backdrop-blur-xs",
                shadowClassName,
              )}
              onClick={turnOff}
            />
          </div>
        )
      );
    },
    [toggled, turnOff],
  );
  return {
    Modal,
    showing: toggled,
    ModalBase,
    handler,
    toggled,
    turnOff,
    turnOn,
    setToggled,
  };
};

export default useModal;
