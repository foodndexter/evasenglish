import { useCallback, useState } from "react";

const useToggle = () => {
  const [toggled, setToggled] = useState(false);

  const turnOn = useCallback(() => setToggled(true), []);
  const turnOff = useCallback(() => setToggled(false), []);

  const handler = useCallback(() => setToggled((prev) => !prev), []);

  return { turnOn, turnOff, handler, toggled, setToggled };
};

export default useToggle;
