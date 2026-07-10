import type { WorkspaceOut } from "../lib/workspace";
import {
  useHealth, useRunHealth, useFleetHealth, useMetrics, useQueue, useAttempts,
} from "../lib/queries";
import { fmtPct, fmtUsd, fmtAge, Sparkline } from "../components/ui";
import { Logo } from "../components/Logo";
import { StartFleet } from "../components/StartFleet";
import { RefreshButton } from "../components/RefreshButton";
import { WorkspaceSetup } from "./Workspace";

// The per-workspace overview: identity FIRST (which repo's fleet is this?), then a
// live-status banner, then the stat cards, then Fleet Config + Run Info panels.
// Every number is derived from the existing org-scoped endpoints — no invented data.
export function Overview({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const health = useHealth();
  const runHealth = useRunHealth();
  const fleetHealth = useFleetHealth();
  const metrics = useMetrics();
  const queue = useQueue();
  const attempts = useAttempts();

  const connected = ws.connection.connected;
  const hasFleet = !!ws.assigned_fleet;
  const ready = connected && hasFleet;

  const engineOnline = !!health.data?.engine_reachable;
  const timersFiring = runHealth.data?.timers_firing ?? false;
  const counts = fleetHealth.data?.counts ?? {};
  const working = counts.working ?? 0;
  const queueLen = queue.data?.length ?? 0;

  // Status: engine offline > stalled > running > idle.
  const status = !engineOnline
    ? { cls: "bad", label: "Engine offline" }
    : !timersFiring
      ? { cls: "bad", label: "Fleet stalled" }
      : working > 0
        ? { cls: "ok", label: "Fleet running" }
        : { cls: "idle", label: "Fleet idle" };

  return (
    <div>
      <div className="crumbs">Fleet / Overview</div>
      <div className="pagehead">
        <div className="pagehead-main">
          <h1>{ws.name}</h1>
          <div className="sub">
            {connected
              ? <span className="repo-chip mono">⎇ {ws.repo_slug}</span>
              : <span className="muted">no repo connected</span>}
            {hasFleet && <span className="pill pill-accent">{ws.assigned_fleet!.name} · {ws.assigned_fleet!.tier}</span>}
          </div>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <span className="muted small live-tag"><span className="live-dot" />live</span>
          <RefreshButton />
          <span className={`statuspill ${status.cls}`}><span className="dot" />{status.label}</span>
          {ready && canManage && <StartFleet ws={ws} />}
        </div>
      </div>

      {!ready ? (
        <OnboardingBanner ws={ws} canManage={canManage} />
      ) : (
        <>
          <div className={`banner ${status.cls}`}>
            <span className="beacon" />
            <span className="banner-text">
              {status.cls === "bad" && !engineOnline && (
                <>Engine export is <b>offline</b> — connect the engine to see live fleet activity.</>
              )}
              {status.cls === "bad" && engineOnline && (
                <>Fleet <b>stalled</b> — periodic timers are not firing.</>
              )}
              {status.cls === "ok" && (
                <>Fleet <b>running</b> — {queueLen} issue{queueLen === 1 ? "" : "s"} in queue, {working} agent{working === 1 ? "" : "s"} working.</>
              )}
              {status.cls === "idle" && (
                <>Fleet <b>idle</b> — {queueLen} issue{queueLen === 1 ? "" : "s"} in queue, no agents currently working.</>
              )}
            </span>
          </div>

          <div className="section-title">This workspace</div>
          <div className="statgrid">
            <Stat label="Issues in queue" value={num(queue.data?.length)} />
            <Stat label="Fleet-routed" value={num(metrics.data?.fleet_routed)} cls="stat-accent" />
            <Stat label="In progress" value={num(working)} sub="agents working" />
            <Stat label="PRs opened" value={num(attempts.data?.filter((a) => a.pr_url).length)} cls="stat-good" />
            <Stat label="Escalated" value={num(metrics.data?.escalated)} cls="stat-warn" sub="to a human" />
            <Stat label="Quarantined" value={num(metrics.data?.quarantined)} cls="stat-bad" sub="needs human" />
          </div>

          <div className="panelgrid" style={{ marginTop: 20 }}>
            <FleetConfig ws={ws} />
            <RunInfo />
          </div>
        </>
      )}
    </div>
  );
}

function num(v: number | undefined | null): string {
  return v === undefined || v === null ? "—" : String(v);
}

function Stat({ label, value, sub, cls }: { label: string; value: string; sub?: string; cls?: string }) {
  return (
    <div className="stat">
      <div className={`stat-value ${cls ?? ""}`}>{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

function FleetConfig({ ws }: { ws: WorkspaceOut }) {
  const c = ws.connection;
  const f = ws.assigned_fleet;
  return (
    <div className="card">
      <div className="card-title">⚙ Fleet configuration</div>
      <dl className="deflist">
        <dt>Assigned fleet</dt>
        <dd>{f ? <>{f.name} <span className="pill pill-accent">{f.tier}</span></> : "—"}</dd>
        <dt>Connected repo</dt>
        <dd className="mono">{ws.repo_slug ?? "—"}</dd>
        <dt>Credential</dt>
        <dd>{c.connected ? <span className="mono">{c.provider_type} · ••••{c.last4}</span> : "—"}</dd>
        <dt>GitHub identity</dt>
        <dd>{c.github_login ? `@${c.github_login}` : "—"}</dd>
      </dl>
      {f && <div className="muted small" style={{ marginTop: 12 }}>{f.description}</div>}
    </div>
  );
}

function RunInfo() {
  const runHealth = useRunHealth();
  const fleetHealth = useFleetHealth();
  const metrics = useMetrics();

  const r = runHealth.data;
  const cycles = fleetHealth.data?.cycles ?? [];
  const series = metrics.data?.cost_series?.map((p) => p.cumulative_usd) ?? [];

  return (
    <div className="card">
      <div className="card-title">
        ⌁ Run info
        {r && <span className={`pill ${r.ok ? "pill-fleet" : "pill-escalate"}`} style={{ marginLeft: "auto" }}>
          {r.ok ? "healthy" : "needs attention"}
        </span>}
      </div>
      <dl className="deflist">
        <dt>Timers</dt>
        <dd>{r ? (r.timers_firing ? <span className="pill pill-fleet">firing</span> : <span className="pill pill-escalate">STALLED</span>) : "—"}</dd>
        <dt>Failed deliveries</dt>
        <dd className={r && r.fail_to_start > 0 ? "error" : ""}>{r ? r.fail_to_start : "—"}</dd>
        <dt>Unresolved stalls</dt>
        <dd className={r && r.unresolved_stalls > 0 ? "error" : ""}>{r ? r.unresolved_stalls : "—"}</dd>
        <dt>GitHub rate</dt>
        <dd className="mono">{r?.rate.remaining != null ? `${r.rate.remaining}/${r.rate.limit ?? "?"}` : "—"}</dd>
      </dl>

      {cycles.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="paneltitle">Last cycles</div>
          {cycles.map((c) => (
            <div key={c.component} className="cyclerow">
              <span>{c.component}</span>
              <span className={c.stale ? "error" : "muted"}>
                {fmtAge(c.age_seconds)} ago{c.stale ? " · stale" : ""}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <div className="paneltitle">Cumulative cost over run</div>
        <div className="metric-big">{fmtUsd(metrics.data?.total_cost_usd)}</div>
        <div className="muted small">
          {metrics.data
            ? <>zero-touch {fmtPct(metrics.data.zero_touch_rate)} · {metrics.data.total_resolved} resolved</>
            : "—"}
        </div>
        <div className="spark-wrap"><Sparkline points={series} /></div>
      </div>
    </div>
  );
}

function OnboardingBanner({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const connected = ws.connection.connected;
  return (
    <div>
      <div className="empty" style={{ marginBottom: 22 }}>
        <div className="big" style={{ display: "flex", justifyContent: "center" }}><Logo size={52} network /></div>
        <h2>{!connected ? "Connect a repository to begin" : "Assign a fleet to begin"}</h2>
        <p>
          {canManage
            ? "This workspace isn't running yet. Connect a GitHub repo and assign one of our preset fleets — then the engine views light up with this repo's activity."
            : "This workspace isn't set up yet. Ask an owner or admin to connect a repo and assign a fleet."}
        </p>
      </div>
      <WorkspaceSetup ws={ws} canManage={canManage} />
    </div>
  );
}
