import { useCallback, useId, useMemo, useRef, useState } from "react";

export type InputInitialValue = {
  value?: string;
  validator?: (value: string) => string | null;
};
export default function useInput<T = HTMLInputElement>(p?: InputInitialValue) {
  const ref = useRef<T | null>(null);
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState(p?.value ?? "");
  const focus = useCallback(() => {
    if (!ref.current) return;

    setTimeout(() => {
      if (ref.current instanceof HTMLInputElement) ref.current.focus();
      if (ref.current instanceof HTMLSelectElement) ref.current.showPicker();
    }, 100);
  }, []);

  const id = useId();
  const message = useMemo(() => {
    if (p?.validator) return p.validator(value);
    if (value.length === 0) return `Nothing has been inserted into ID:${id}`;
    return null;
  }, [p, value, id]);

  return { ref, focus, id, focused, setFocused, value, setValue, message };
}
