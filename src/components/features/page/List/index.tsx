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
  const biz = useMemo<Biz | null>(() => {
    return data?.biz?.find((b) => b.id === B.value) ?? null;
  }, [data, B.value]);

  if (error) return <h1>ERROR:{error?.message}</h1>;
  if (!data) return <h1>Not a user</h1>;

  return (
    <>
      <header className="space-y-4">
        <B.Component
          {...B.props}
          label={{ children: "사업장" }}
          data={data.biz.map(({ name, id }) => ({ title: name, value: id }))}
        />
        {B.value.length > 0 && biz && (
          <Bizinfo {...biz} user_id={user_id} isPending={isPending} />
        )}
      </header>
      {B.value.length > 0 && biz && <BizList {...biz} user_id={user_id} />}
    </>
  );
};

export default AdminPage;
