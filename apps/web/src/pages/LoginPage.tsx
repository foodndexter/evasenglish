import { useMutation } from "@tanstack/react-query";
import { LoginSchema } from "@evasenglish/contracts";
import type { LoginUser } from "@evasenglish/contracts";
import { apiFetch } from "@/lib/api";
import { getDeviceInfo } from "@/utils/device";

type LoginResponse = {
  success: boolean;
  identifier: string;
  database: string;
};

export default function LoginPage() {
  const mutation = useMutation({
    mutationFn: async (body: LoginUser) => {
      const validated = LoginSchema.parse(body);

      return apiFetch<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(validated),
      });
    },
  });

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">API Connection Test</h1>

      <button
        className="rounded-lg bg-black px-6 py-3 text-white disabled:opacity-50"
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate({
            identifier: "test@example.com",
            password: "12345678",
            device: getDeviceInfo(),
          })
        }
      >
        {mutation.isPending ? "Loading..." : "Test Login"}
      </button>

      {mutation.isSuccess && (
        <pre>{JSON.stringify(mutation.data, null, 2)}</pre>
      )}

      {mutation.isError && (
        <p className="text-red-500">{mutation.error.message}</p>
      )}
    </main>
  );
}
