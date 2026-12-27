import { useCallback, useTransition, type ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export default function useForm() {
  const [isPending, handler] = useTransition();
  const Form = useCallback(
    (props: ComponentProps<"form">) => (
      <form
        {...props}
        onSubmit={(e) => {
          e.preventDefault();
          if (props?.onSubmit) props.onSubmit(e);
        }}
        className={twMerge(
          "border p-2 rounded border-border-light dark:border-border-dark bg-bg-lighter dark:bg-bg-dark",
          props?.className,
        )}
      />
    ),
    [],
  );

  return { Form, isPending, handler };
}
