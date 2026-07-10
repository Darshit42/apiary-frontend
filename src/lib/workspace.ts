// Workspace / repo / fleet data + mutations (Stage 4a). All reads are org-scoped
// server-side, so these only ever return the logged-in org's workspaces.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { components } from "../api/schema";

export type WorkspaceOut = components["schemas"]["WorkspaceOut"];
export type FleetOut = components["schemas"]["FleetOut"];
export type JobOut = components["schemas"]["JobOut"];

export function useJobs() {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      const { data, error } = await api.GET("/api/v1/jobs");
      if (error) throw new Error("could not load jobs");
      return data;
    },
    refetchInterval: 5_000,   // real-time: jobs progress pending -> running -> pr_opened
  });
}

export const WORKSPACES_KEY = ["workspaces"];

export function useWorkspaces() {
  return useQuery({
    queryKey: WORKSPACES_KEY,
    queryFn: async () => {
      const { data, error } = await api.GET("/api/v1/workspaces");
      if (error) throw new Error("could not load workspaces");
      return data;
    },
  });
}

export function useFleets() {
  return useQuery({
    queryKey: ["fleets"],
    queryFn: async () => {
      const { data, error } = await api.GET("/api/v1/fleets");
      if (error) throw new Error("could not load fleets");
      return data;
    },
  });
}

export function useFleetStatus(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["fleet-status", workspaceId],
    enabled: !!workspaceId,
    refetchInterval: 5_000,
    queryFn: async () => {
      const { data, error } = await api.GET("/api/v1/workspaces/{workspace_id}/fleet-status", {
        params: { path: { workspace_id: workspaceId! } },
      });
      if (error) throw new Error("could not load fleet status");
      return data;
    },
  });
}

export function useWorkspaceActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: WORKSPACES_KEY });

  return {
    async runFleet(workspaceId: string) {
      const { data, error } = await api.POST("/api/v1/workspaces/{workspace_id}/run-fleet", {
        params: { path: { workspace_id: workspaceId } },
      });
      if (error) throw new Error(errMsg(error, "Could not start fleet"));
      await qc.invalidateQueries({ queryKey: ["jobs"] });
      await qc.invalidateQueries({ queryKey: ["fleet-status", workspaceId] });
      return data;
    },
    async resetJobs(workspaceId: string) {
      const { data, error } = await api.POST("/api/v1/workspaces/{workspace_id}/reset-jobs", {
        params: { path: { workspace_id: workspaceId } },
      });
      if (error) throw new Error(errMsg(error, "Could not reset jobs"));
      await qc.invalidateQueries({ queryKey: ["jobs"] });
      await qc.invalidateQueries({ queryKey: ["fleet-status", workspaceId] });
      return data;
    },
    async connectRepo(workspaceId: string, repo_slug: string, pat: string) {
      const { data, error } = await api.POST("/api/v1/workspaces/{workspace_id}/connect-repo", {
        params: { path: { workspace_id: workspaceId } },
        body: { repo_slug, pat },
      });
      if (error) throw new Error(errMsg(error, "Connect failed"));
      await refresh();
      return data;
    },
    async assignFleet(workspaceId: string, fleet_id: string) {
      const { data, error } = await api.POST("/api/v1/workspaces/{workspace_id}/assign-fleet", {
        params: { path: { workspace_id: workspaceId } },
        body: { fleet_id },
      });
      if (error) throw new Error(errMsg(error, "Assign failed"));
      await refresh();
      return data;
    },
  };
}

function errMsg(error: unknown, fallback: string): string {
  const detail = (error as { detail?: unknown })?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
  return fallback;
}
