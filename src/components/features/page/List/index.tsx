"use client";

import { useSelect } from "@/components/forms";
import { useQuery } from "@tanstack/react-query";
import Bizinfo from "./Bizinfo";
import { useMemo } from "react";
import { Biz } from "@/types";
import BizList from "./BizList";
import { userQuery } from "@/lib/queries/client.query";

const AdminPage = ({ user_id }: { user_id: string }) => {
  const { data, isPending, error } = useQuery(userQuery());
  const B = useSelect({ value: data?.biz?.[0]?.id });

  const biz = useMemo<null | Biz>(() => {
    console.log(data);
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
      {B.value.length > 0 && biz && <BizList {...biz} user_id={user_id} />}
    </>
  );
};

export default AdminPage;
