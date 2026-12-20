import { Biz, Student } from "@/types";
import { ActionDispatch } from "react";
import { IoTriangle } from "react-icons/io5";
import { twMerge } from "tailwind-merge";
import { Filter, FilterType } from ".";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { CgSpinner } from "react-icons/cg";
import StudentTR from "./StudentTR";
import { bizQuery, studentQuery } from "@/lib/queries/client.query";
import { BizData, queryFn } from "@/lib/queries/biz";
import queryKeys from "@/lib/queries/queryKeys";

type Props = {
  state: Filter;
  dispatch: ActionDispatch<
    [
      action: {
        payload?: any;
        type: FilterType;
      },
    ]
  >;
  biz: Biz;
};

type Data = {
  hasNextPage: boolean;
  students: Student[];
  currentPage: number;
  count: number;
};
const Body = ({ biz, state, dispatch }: Props) => {
  const { data, isPending, error, refetch } = useInfiniteQuery<Data>({
    initialPageParam: 1,
    getNextPageParam: () => null,
    queryKey: queryKeys.students(biz.id),
    queryFn: async ({ pageParam }): Promise<Data> => {
      const data = (await queryFn(
        `/api/biz/${biz.id}/students?page=${pageParam}`,
      )) as Data;

      // const data = await res.json();

      return data;
    },
  });

  // getStudent(data);
  return (
    <>
      <button onClick={async () => await refetch()}>refetch</button>
      <table className="w-full border">
        <thead className="w-full">
          <tr className="border border-primary w-full">
            {heads.map((h, i) => (
              <td
                key={h}
                className={twMerge(
                  "border",
                  `w-1/${(heads.length - 1) * 2}`,
                  i === 0 && "w-1/2 md:mobile:w-1/2",
                )}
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
        <tbody>
          {isPending || error ? (
            <tr>
              <td className="border py-10 text-center font-bold" colSpan={1000}>
                {isPending ? (
                  <CgSpinner className="mx-auto animate-spin text-2xl text-primary" />
                ) : (
                  "ERROR: " + error?.message
                )}
              </td>
            </tr>
          ) : (
            <StudentTR />
          )}
        </tbody>
      </table>
    </>
  );
};

export default Body;

const heads: FilterType[] = ["이름", "클래스", "결제일", "학교"];

const getStudent = (data?: BizData | void) => {
  if (!data) return [];

  console.log(data);
};
