// TanStack Query hooks, one per read-only endpoint. Each is fully typed by the
// generated client — no hand-written response shapes.
//
// Refresh policy: operational/activity views poll on a short interval so the
// dashboard is real-time; the Metrics/Analytics view (a heavier server-side
// aggregate) does NOT poll — it refreshes on open / window focus / manual
// Refresh, so it never hammers the aggregate. Every view also refetches on tab
// focus and on mount (see main.tsx), and pages expose a manual Refresh button.
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

function unwrap<T>(res: { data?: T; error?: unknown }): T {
  if (res.error || res.data === undefined) {
    throw new Error(typeof res.error === "string" ? res.error : "request failed");
  }
  return res.data;
}

const LIVE = 5_000;      // operational: fleet, queue, health — real-time
const ACTIVITY = 8_000;  // activity feeds: decisions, attempts, events

export const useHealth = () =>
  useQuery({ queryKey: ["health"], queryFn: async () => unwrap(await api.GET("/api/v1/health")), refetchInterval: LIVE });

export const useContext_ = () =>
  useQuery({ queryKey: ["context"], queryFn: async () => unwrap(await api.GET("/api/v1/context")), refetchInterval: 15_000 });

// Metrics is the heavy aggregate. `live=false` (Analytics page) -> manual only.
export const useMetrics = (live = true) =>
  useQuery({ queryKey: ["metrics"], queryFn: async () => unwrap(await api.GET("/api/v1/metrics")), refetchInterval: live ? 15_000 : false });

export const useFleet = () =>
  useQuery({ queryKey: ["fleet"], queryFn: async () => unwrap(await api.GET("/api/v1/fleet")), refetchInterval: LIVE });

export const useQueue = () =>
  useQuery({ queryKey: ["queue"], queryFn: async () => unwrap(await api.GET("/api/v1/queue")), refetchInterval: LIVE });

export const useDecisions = () =>
  useQuery({ queryKey: ["decisions"], queryFn: async () => unwrap(await api.GET("/api/v1/decisions")), refetchInterval: ACTIVITY });

export const useFleetHealth = () =>
  useQuery({ queryKey: ["fleet-health"], queryFn: async () => unwrap(await api.GET("/api/v1/fleet/health")), refetchInterval: LIVE });

export const useEvents = () =>
  useQuery({ queryKey: ["events"], queryFn: async () => unwrap(await api.GET("/api/v1/events")), refetchInterval: LIVE });

export const useRunHealth = () =>
  useQuery({ queryKey: ["run-health"], queryFn: async () => unwrap(await api.GET("/api/v1/run-health")), refetchInterval: LIVE });

export const useAttempts = () =>
  useQuery({ queryKey: ["attempts"], queryFn: async () => unwrap(await api.GET("/api/v1/attempts")), refetchInterval: ACTIVITY });
