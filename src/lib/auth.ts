// Auth state + mutations. The session is an httpOnly cookie the browser sends
// automatically (client.ts sets credentials:"include"); we never see or store
// a token. `useMe` is the single source of "who am I" — a 401 means logged out.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Me } from "../api/client";

export const ME_KEY = ["me"];

export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    // A 401 is a normal state (logged out), not a transient error — don't retry.
    retry: false,
    queryFn: async (): Promise<Me | null> => {
      const { data, error } = await api.GET("/api/v1/auth/me");
      if (error) return null; // unauthenticated
      return data ?? null;
    },
  });
}

export function useAuthActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries();

  return {
    async login(email: string, password: string) {
      const { data, error } = await api.POST("/api/v1/auth/login", {
        body: { email, password },
      });
      if (error) throw new Error(errMsg(error, "Login failed"));
      await refresh();
      return data;
    },
    async signup(body: { email: string; password: string; org_name?: string; invite_token?: string }) {
      const { data, error } = await api.POST("/api/v1/auth/signup", { body });
      if (error) throw new Error(errMsg(error, "Signup failed"));
      await refresh();
      return data;
    },
    async logout() {
      await api.POST("/api/v1/auth/logout", {});
      await refresh();
    },
    async switchOrg(orgId: string) {
      const { error } = await api.POST("/api/v1/auth/switch-org", {
        body: { org_id: orgId },
      });
      if (error) throw new Error(errMsg(error, "Could not switch org"));
      await refresh();
    },
    async createInvite(email: string, role: "owner" | "admin" | "member") {
      const { data, error } = await api.POST("/api/v1/auth/invites", {
        body: { email, role },
      });
      if (error) throw new Error(errMsg(error, "Invite failed"));
      return data;
    },
  };
}

// FastAPI errors come back as {detail: string | [{msg}]}. Flatten to a string.
function errMsg(error: unknown, fallback: string): string {
  const detail = (error as { detail?: unknown })?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
  return fallback;
}
