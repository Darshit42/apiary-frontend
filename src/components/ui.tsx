import type { ReactNode } from "react";

export function fmtPct(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : `${(v * 100).toFixed(1)}%`;
}
export function fmtUsd(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : `$${v.toFixed(4)}`;
}
export function fmtAge(s: number | null | undefined): string {
  if (s === null || s === undefined) return "—";
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${s % 60}s`;
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}

// Colour for a timeline event kind (good / bad / neutral).
const EVENT_CLASS: Record<string, string> = {
  agent_spawned: "pill pill-fleet", claimed: "pill pill-fleet", pr_opened: "pill pill-fleet",
  lease_extended: "pill pill-muted", reclaimed: "pill pill-warn", nudged: "pill pill-warn",
  deferred: "pill pill-muted", session_reaped: "pill pill-muted", poll_reaped: "pill pill-muted",
  kicked: "pill pill-escalate", quarantined: "pill pill-escalate",
  token_cap_kill: "pill pill-escalate", fail_to_start: "pill pill-escalate",
  blocked_permission: "pill pill-escalate",
};
export function EventPill({ kind }: { kind: string }) {
  return <span className={EVENT_CLASS[kind] ?? "pill pill-muted"}>{kind}</span>;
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

export function Sparkline({ points, w = 240, h = 44 }: { points: number[]; w?: number; h?: number }) {
  if (points.length < 2) return <span className="muted small">accumulating…</span>;
  const max = Math.max(...points), min = Math.min(...points, 0);
  const rng = max - min || 1;
  const pts = points.map((v, i) =>
    `${((i / (points.length - 1)) * w).toFixed(1)},${(h - ((v - min) / rng) * h).toFixed(1)}`);
  const area = `0,${h} ${pts.join(" ")} ${w},${h}`;
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-label="cumulative cost">
      <polygon points={area} fill="var(--accent-soft)" />
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={pts.join(" ")} />
    </svg>
  );
}

export function Skeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="skeleton pad">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="sk-row" />)}
    </div>
  );
}

export function AsyncBlock<T>({
  query,
  children,
}: {
  query: { isLoading: boolean; error: unknown; data?: T };
  children: (data: T) => ReactNode;
}) {
  if (query.isLoading) return <Skeleton />;
  if (query.error) return <div className="error pad">Error: {String((query.error as Error)?.message ?? query.error)}</div>;
  if (query.data === undefined) return <div className="muted pad">No data.</div>;
  return <>{children(query.data)}</>;
}
