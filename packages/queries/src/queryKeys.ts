export const queryKeys = {
  user: () => ["user"],
  lessons: (biz_id: string) => ["lessons", biz_id],
  organizations: (biz_id: string) => ["organizations", biz_id],
  parents: (biz_id: string) => ["parents", biz_id],
};
