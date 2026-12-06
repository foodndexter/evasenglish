"use client";

import queryKeys from "@/lib/queries/queryKeys";
import { useQuery } from "@tanstack/react-query";

const Settings = ({ user_id }: { user_id: string }) => {
  const { data, isPending, error } = useQuery(queryKeys.user.own(user_id));
  if (isPending) return <h1>loading....</h1>;
  if (error) return <h1>ERROR:{error.message}</h1>;

  return (
    <div>
      <h1>Settings</h1>
      <div>
        {data?.name} {data?.biz.length}개의 사업체
      </div>
    </div>
  );
};

export default Settings;
