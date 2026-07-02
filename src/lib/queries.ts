// TanStack Query hooks, one per read-only endpoint. Each is fully typed by the
// generated client — no hand-written response shapes.
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

function unwrap<T>(res: { data?: T; error?: unknown }): T {
  if (res.error || res.data === undefined) {
    throw new Error(typeof res.error === "string" ? res.error : "request failed");
  }
  return res.data;
}

const REFETCH = 10_000; // dashboard auto-refresh

export const useHealth = () =>
  useQuery({ queryKey: ["health"], queryFn: async () => unwrap(await api.GET("/api/v1/health")), refetchInterval: REFETCH });

export const useContext_ = () =>
  useQuery({ queryKey: ["context"], queryFn: async () => unwrap(await api.GET("/api/v1/context")) });

export const useMetrics = () =>
  useQuery({ queryKey: ["metrics"], queryFn: async () => unwrap(await api.GET("/api/v1/metrics")), refetchInterval: REFETCH });

export const useFleet = () =>
  useQuery({ queryKey: ["fleet"], queryFn: async () => unwrap(await api.GET("/api/v1/fleet")), refetchInterval: REFETCH });

export const useQueue = () =>
  useQuery({ queryKey: ["queue"], queryFn: async () => unwrap(await api.GET("/api/v1/queue")), refetchInterval: REFETCH });

export const useDecisions = () =>
  useQuery({ queryKey: ["decisions"], queryFn: async () => unwrap(await api.GET("/api/v1/decisions")) });

export const useFleetHealth = () =>
  useQuery({ queryKey: ["fleet-health"], queryFn: async () => unwrap(await api.GET("/api/v1/fleet/health")), refetchInterval: REFETCH });

export const useEvents = () =>
  useQuery({ queryKey: ["events"], queryFn: async () => unwrap(await api.GET("/api/v1/events")), refetchInterval: REFETCH });

export const useRunHealth = () =>
  useQuery({ queryKey: ["run-health"], queryFn: async () => unwrap(await api.GET("/api/v1/run-health")), refetchInterval: REFETCH });

export const useAttempts = () =>
  useQuery({ queryKey: ["attempts"], queryFn: async () => unwrap(await api.GET("/api/v1/attempts")) });
