"use client";

import { useSelect } from "@/components/forms";
import queryKeys from "@/lib/queries/queryKeys";
import { useQuery } from "@tanstack/react-query";
import Bizinfo from "./Bizinfo";
import { useMemo } from "react";
import { Biz } from "@/types";

const AdminPage = ({ user_id }: { user_id: string }) => {
  const { data, isPending, error } = useQuery(queryKeys.user.own(user_id));
  const B = useSelect({ value: data?.biz?.[0]?.id });

  const biz = useMemo<null | Biz>(() => {
    const found = data?.biz?.find((b) => b.id === B.value);
    if (found) return found;
    return null;
  }, [data, B.value]);
  if (!data) return <h1>Not a user</h1>;

  return (
    <>
      <header>
        <B.Component
          {...B.props}
          label={{ children: "사업장" }}
          data={data.biz.map(({ name, id }) => ({ title: name, value: id }))}
        />
        {B.value.length > 0 && biz && <Bizinfo {...biz} user_id={user_id} />}
      </header>
      {B.value.length > 0 && (
        <section>
          <div>accordion for lessons</div>
          <div>accordion for organizations</div>
          <div>accordion for parents</div>
        </section>
      )}
    </>
  );
};

export default AdminPage;
