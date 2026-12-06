import { Biz, Lesson, Organization, Parent, StudentEntity } from "@/types";
import { ActionDispatch, useEffect } from "react";
import { IoTriangle } from "react-icons/io5";
import { twMerge } from "tailwind-merge";
import { Filter, FilterType } from ".";
import { useQuery } from "@tanstack/react-query";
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

const Body = ({ biz, state, dispatch }: Props) => {
  const { data, isPending, error } = useQuery(queryKeys.biz.bizWithAll(biz.id));
  if (isPending) return <div>is loading biz data</div>;
  if (error) return <h1>ERROR: {error.message}</h1>;
  const { organizations, students: fetchedStudents, lessons, parents } = data;

  getStudent(fetchedStudents, lessons, organizations, parents);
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
      <tbody>
        <tr>
          <th>here</th>
        </tr>
      </tbody>
    </table>
  );
};

export default Body;

const heads: FilterType[] = ["이름", "클래스", "결제일"];

const getStudent = (
  student: StudentEntity[],
  lessons: Lesson[],
  organizations: Organization[],
  parents: Parent[],
) => {
  console.log({ student, lessons, organizations, parents });
};
