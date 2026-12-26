import { useCallback, useTransition, type ComponentProps } from "react";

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
      />
    ),
    [],
  );

  return { Form, isPending, handler };
}
