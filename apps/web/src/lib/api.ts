import { useAuthStore } from "@/stores";

const API_URL = import.meta.env.VITE_API_URL;

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");

  const accessToken = useAuthStore.getState().accessToken;

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(
    `${API_URL}${path.startsWith("/") ? path : `/${path}`}`,
    {
      ...options,
      headers,
      credentials: "include",
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : JSON.stringify(data.message ?? "API request failed"),
    );
  }

  return data as T;
}
