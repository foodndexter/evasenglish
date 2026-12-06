"use client";

import { Button, useSelect } from "../../..";
import { useQuery } from "@tanstack/react-query";
import Head from "./Head";
import Body from "./Body";
import { useCallback, useMemo, useReducer } from "react";
import { bizQueries, useBizMutation } from "@/lib/queries/biz";
import { a } from "@/fn";
import { Biz } from "@/types";
import queryKeys from "@/lib/queries/queryKeys";

const Home = ({ user_id }: { user_id: string }) => {
  const { data, isPending } = useQuery(queryKeys.user.own(user_id));
  const B = useSelect();

  const biz = useMemo<Biz | null>(() => {
    if (!data || data.biz.length === 0 || B.message) return null;
    const found = data.biz.find((b) => b.id === B.value);
    return found ?? null;
  }, [data, B]);

  const [state, dispatch] = useReducer(reducer, initialState);

  const { mutation, cacheUser } = useBizMutation(
    B.value,
    bizQueries.single(B.value).queryKey,
  );

  const testFn = useCallback(async () => {
    try {
      const updatedBiz = await mutation.mutateAsync({
        action: "patch",
        payload: {
          name: "에바즈 영어 전문 둔산점 학원",
          ceo: "윤덕현",
          id: B.value,
        },
      });

      //@ts-expect-error: must have an id
      cacheUser(user_id!, updatedBiz?.id);

      console.log(updatedBiz);
    } catch (error) {
      if (error instanceof Error) a(error.message);
    }
  }, [B, mutation, user_id, cacheUser]);

  if (isPending) return <h1>Loading...</h1>;
  if (!data) return null;
  return (
    <main className="max-w-225 mx-auto space-y-2">
      <button onClick={testFn}>click me</button>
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
