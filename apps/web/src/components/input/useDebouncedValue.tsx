import { useEffect, useState } from "react";

function useDebouncedValue<T>(payload: T, debouncedTime?: number) {
  const [value, setValue] = useState(payload);

  useEffect(() => {
    const id = setTimeout(() => setValue(payload), debouncedTime ?? 300);

    return () => clearTimeout(id);
  }, [payload, debouncedTime]);

  return [value, setValue];
}

export default useDebouncedValue;
