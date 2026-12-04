"use client";

import { useSelect } from "../../..";
import { useQuery } from "@tanstack/react-query";
import { userQueries } from "@/lib/queries/user";
import Head from "./Head";
import Body from "./Body";
import { useCallback, useReducer } from "react";

const Home = ({ user_id }: { user_id?: string }) => {
  const { data, isPending } = useQuery(userQueries.own(user_id));
  const B = useSelect();
  const [state, dispatch] = useReducer(reducer, initialState);

  const testFn = useCallback(async () => {
    const res = await fetch(`/api/biz/${B.value}`);
    const data = await res.json();
    console.log(data);
  }, [B]);
  if (isPending) return <h1>Loading...</h1>;
  if (!data) return null;
  return (
    <main className="max-w-225 mx-auto space-y-2">
      <button onClick={testFn}>click me</button>
      <Head B={B} user={data} />
      <Body B={B} user={data} state={state} dispatch={dispatch} />
    </main>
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
