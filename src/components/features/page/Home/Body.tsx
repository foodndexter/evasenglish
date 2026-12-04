import { Button, SelectInput } from "@/components/forms";
import { Biz, BizUser } from "@/types";
import { ActionDispatch, useEffect, useMemo } from "react";
import { IoTriangle } from "react-icons/io5";
import { twMerge } from "tailwind-merge";
import { Filter, FilterType } from ".";

type Props = {
  user: BizUser;
  B: SelectInput;
  state: Filter;
  dispatch: ActionDispatch<
    [
      action: {
        payload?: any;
        type: FilterType;
      },
    ]
  >;
};

const Body = ({ user, B, state, dispatch }: Props) => {
  const biz = useMemo<Biz | null>(() => {
    const found = user.biz.find((b) => b.id === B.value);

    return found ?? null;
  }, [B, user]);

  useEffect(() => console.log(state), [state]);

  if (!biz)
    return (
      <div className="h-[calc(100vh-170px)] flex flex-col">
        <Button className="border flex-1" isTouchable onClick={B.showPicker}>
          Please select a business
        </Button>
      </div>
    );

  return (
    <table className="w-full">
      <thead className="w-full">
        <tr className="border border-primary w-full">
          {heads.map((h, i) => (
            <td
              key={h}
              className={twMerge("border", "w-1/4", i === 0 && "w-1/2")}
            >
              <button
                className="justify-center w-full font-bold items-center gap-2"
                onClick={() => dispatch({ type: h })}
              >
                {h}
                {h === state.type && (
                  <IoTriangle
                    className={twMerge(
                      "text-xs opacity-30",
                      state.value === "dscd" && "rotate-180",
                    )}
                  />
                )}
              </button>
            </td>
          ))}
        </tr>
      </thead>
    </table>
  );
};

export default Body;

const heads: FilterType[] = ["이름", "클래스", "결제일"];

console.log("/api/biz/lessons".split("/biz"));
