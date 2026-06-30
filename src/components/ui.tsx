import type { ReactNode } from "react";

export function fmtPct(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : `${(v * 100).toFixed(1)}%`;
}
export function fmtUsd(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : `$${v.toFixed(4)}`;
}

const ROUTE_CLASS: Record<string, string> = {
  fleet: "pill pill-fleet",
  escalate: "pill pill-escalate",
};
const STATE_CLASS: Record<string, string> = {
  working: "pill pill-fleet",
  idle: "pill pill-muted",
  stuck: "pill pill-warn",
  dead: "pill pill-escalate",
};

export function Pill({ kind, value }: { kind: "route" | "state"; value?: string | null }) {
  if (!value) return <span className="pill pill-muted">—</span>;
  const cls = (kind === "route" ? ROUTE_CLASS : STATE_CLASS)[value] ?? "pill pill-muted";
  return <span className={cls}>{value}</span>;
}

export function AsyncBlock<T>({
  query,
  children,
}: {
  query: { isLoading: boolean; error: unknown; data?: T };
  children: (data: T) => ReactNode;
}) {
  if (query.isLoading) return <div className="muted pad">Loading…</div>;
  if (query.error) return <div className="error pad">Error: {String((query.error as Error)?.message ?? query.error)}</div>;
  if (query.data === undefined) return <div className="muted pad">No data.</div>;
  return <>{children(query.data)}</>;
}
