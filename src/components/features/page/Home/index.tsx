"use client";

import { Button, useSelect } from "../../..";
import { useQuery } from "@tanstack/react-query";
import Head from "./Head";
import Body from "./Body";
import { useCallback, useMemo, useReducer } from "react";
import { bizQueries, useBizMutation } from "@/lib/queries/biz";
import { a } from "@/fn";
import { Biz } from "@/types";
import { userQuery } from "@/lib/queries/client.query";

const Home = ({ user_id }: { user_id: string }) => {
  const { data, isPending } = useQuery(userQuery());
  const B = useSelect();

  const biz = useMemo<Biz | null>(() => {
    if (!data || data.biz.length === 0 || B.message) return null;
    const found = data.biz.find((b) => b.id === B.value);
    return found ?? null;
  }, [data, B]);

  const [state, dispatch] = useReducer(reducer, initialState);

  if (isPending) return <h1>Loading...</h1>;
  if (!data) return null;
  return (
    <>
      <Head B={B} user={data} biz={biz} />
      {!biz ? (
        <div className="h-[calc(100vh-170px)] flex flex-col">
          <Button className="border flex-1" isTouchable onClick={B.showPicker}>
            Please select a business
          </Button>
        </div>
      ) : (
        <Body biz={biz} state={state} dispatch={dispatch} />
      )}
    </>
  );
};

export default Home;

const initialState: Filter = { type: "결제일", value: "ascd" };

type ReducerProps<T, TType = keyof T> = (
  state: T,
  action: { payload?: any; type: TType },
) => T;

export type FilterType = "결제일" | "클래스" | "학교" | "부서" | "이름" | "";
export type FilterValue = "ascd" | "desc" | "";
export type Filter = { type: FilterType; value: FilterValue | string };

const reducer: ReducerProps<Filter, FilterType> = (state, action) => {
  switch (action.type) {
    case "결제일":
      return {
        type: action.type,
        value: state.value === "ascd" ? "dscd" : "ascd",
      };

    default:
      return {
        type: action.type,
        value:
          action.type !== state.type
            ? "dscd"
            : state.value === "ascd"
              ? "dscd"
              : "ascd",
      };
  }
};
