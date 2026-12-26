import { useCallback, useId, useRef, useState } from "react";

export default function useInput<T = HTMLInputElement>() {
  const ref = useRef<T | null>(null);
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");
  const focus = useCallback(() => {
    if (!ref.current) return;

    setTimeout(() => {
      if (ref.current instanceof HTMLInputElement) ref.current.focus();
      if (ref.current instanceof HTMLSelectElement) ref.current.showPicker();
    }, 100);
  }, []);

  const id = useId();

  return { ref, focus, id, focused, setFocused, value, setValue };
}
