import { queryOptions } from "@tanstack/react-query";
import { AttendanceQRSchema } from "@evasenglish/contracts";
import { apiFetch } from "@/lib/api";

export const attendanceQueries = {
  qr: (biz_id: string) =>
    queryOptions({
      queryKey: ["attendance", biz_id, "qr"] as const,

      queryFn: async () => {
        const data = await apiFetch<unknown>(`/attendance/qr/${biz_id}`);

        return AttendanceQRSchema.parse(data);
      },

      staleTime: 0,
      gcTime: 0,

      refetchInterval: (query) => {
        const data = query.state.data;

        if (!data) return false;

        return Math.max(100, data.expiresAt - Date.now());
      },

      refetchIntervalInBackground: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,

      retry: 1,
    }),
};
