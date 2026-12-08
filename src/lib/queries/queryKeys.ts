const queryKeys = {
  user: () => ["user"] as const,
  biz: (biz_id: string) => ["biz", biz_id] as const,
  contacts: (biz_id: string) => ["biz", biz_id, "contacts"] as const,
  lessons: (biz_id: string) => ["biz", biz_id, "lessons"] as const,
  organizations: (biz_id: string) => ["biz", biz_id, "organizations"] as const,
  parents: (biz_id: string) => ["biz", biz_id, "parents"] as const,
  students: (biz_id: string) => ["biz", biz_id, "students"] as const,
  payments: (biz_id: string) => ["biz", biz_id, "payments"] as const,
};

export default queryKeys;
