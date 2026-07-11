import { fmtUsd, Sparkline } from "../components/ui";
import { Logo } from "../components/Logo";
import { StartFleet } from "../components/StartFleet";
import { RefreshButton } from "../components/RefreshButton";
import { useJobs, useFleetStatus, type WorkspaceOut, type JobOut } from "../lib/workspace";
import { WorkspaceSetup } from "./Workspace";

// The per-workspace overview: identity FIRST (which repo's fleet is this?), a live
// status from the ACTUAL hosted fleet (jobs), then per-org fix-run stats. This is
// the hosted model — status comes from real jobs, not the legacy engine timers.
export function Overview({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const jobsQ = useJobs();
  const fleetStatus = useFleetStatus(ws.id);

  const connected = ws.connection.connected;
  const hasFleet = !!ws.assigned_fleet;
  const ready = connected && hasFleet;

  const jobs = (jobsQ.data ?? []).filter((j) => j.workspace_id === ws.id);
  const active = jobs.filter((j) => j.status === "running" || j.status === "pending").length;
  const running = !!fleetStatus.data?.running || active > 0;
  const prs = jobs.filter((j) => j.pr_url).length;
  const unverified = jobs.filter((j) => j.status === "pr_opened" && j.tests_passed === false).length;
  const vetoed = jobs.filter((j) => j.status === "vetoed").length;
  const failed = jobs.filter((j) => j.status === "failed").length;
  const tokens = jobs.reduce((s, j) => s + j.tokens, 0);

  const status = running
    ? { cls: "ok", label: "Fleet running" }
    : { cls: "idle", label: "Idle" };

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
              {running
                ? <>Fleet <b>running</b> — {active} fix job{active === 1 ? "" : "s"} in progress on <span className="mono">{ws.repo_slug}</span>.</>
                : jobs.length === 0
                  ? <>Fleet <b>idle</b> — no runs yet. {canManage ? "Click Start Fleet to scan open issues and fix the auto-fixable ones." : "An owner/admin can start a run."}</>
                  : <>Fleet <b>idle</b> — {jobs.length} run{jobs.length === 1 ? "" : "s"} so far, {prs} PR{prs === 1 ? "" : "s"} opened. {canManage ? "Start Fleet again to process new issues." : ""}</>}
            </span>
          </div>

          <div className="section-title">This workspace</div>
          <div className="statgrid">
            <Stat label="Fix runs" value={String(jobs.length)} />
            <Stat label="In progress" value={String(active)} cls={active ? "stat-accent" : ""} />
            <Stat label="PRs opened" value={String(prs)} cls="stat-good" />
            <Stat label="Unverified" value={String(unverified)} cls="stat-warn" sub="base already broken" />
            <Stat label="Vetoed" value={String(vetoed)} cls="stat-warn" sub="policy / protected" />
            <Stat label="Failed" value={String(failed)} cls="stat-bad" />
          </div>

          <div className="panelgrid" style={{ marginTop: 20 }}>
            <FleetConfig ws={ws} />
            <RunInfo jobs={jobs} tokens={tokens} />
          </div>
        </>
      )}
    </div>
  );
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

function RunInfo({ jobs, tokens }: { jobs: JobOut[]; tokens: number }) {
  // cumulative cost over runs (chronological)
  const chrono = [...jobs].reverse();
  let acc = 0;
  const series = chrono.map((j) => (acc += j.cost));
  const cost = jobs.reduce((s, j) => s + j.cost, 0);
  const last = jobs[0];   // newest (jobs come newest-first)

  return (
    <div className="card">
      <div className="card-title">⌁ Run info</div>
      <dl className="deflist">
        <dt>Total fix runs</dt>
        <dd>{jobs.length}</dd>
        <dt>Last run</dt>
        <dd>{last ? <span className="pill pill-muted">{last.status}</span> : "—"}</dd>
        <dt>Tokens used</dt>
        <dd className="mono">{tokens.toLocaleString()}</dd>
        <dt>Total cost</dt>
        <dd className="mono">{fmtUsd(cost)}</dd>
      </dl>
      <div style={{ marginTop: 16 }}>
        <div className="paneltitle">Cumulative cost over runs</div>
        <div className="metric-big">{fmtUsd(cost)}</div>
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
