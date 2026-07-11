import { useEffect, useState } from "react";
import { Skeleton } from "../components/ui";
import { useJobs, useWorkspaceActions, type WorkspaceOut } from "../lib/workspace";

// Real hosted-executor fix runs for the org (org-scoped server-side). Shows the
// full pipeline outcome per issue: fixed -> PR, vetoed (protected path / policy),
// or tests failed. Diffs are never shown — only metadata (the hosted stance).
export function Jobs({ ws, canManage }: { ws: WorkspaceOut; canManage: boolean }) {
  const q = useJobs();
  const actions = useWorkspaceActions();
  const [resetting, setResetting] = useState(false);
  if (q.isLoading) return <Skeleton rows={6} />;
  if (q.error) return <div className="pad error">Could not load jobs.</div>;
  const jobs = q.data ?? [];

  const prs = jobs.filter((j) => j.pr_url).length;
  const vetoed = jobs.filter((j) => j.status === "vetoed").length;
  const stuck = jobs.filter((j) => j.status === "running" || j.status === "pending").length;

  async function reset() {
    setResetting(true);
    try {
      await actions.resetJobs(ws.id);
    } finally {
      setResetting(false);
    }
  }

  return (
    <div>
      <div className="statgrid cols-4" style={{ marginBottom: 20 }}>
        <Stat label="Fix runs" value={String(jobs.length)} />
        <Stat label="PRs opened" value={String(prs)} cls="stat-good" />
        <Stat label="Vetoed" value={String(vetoed)} cls="stat-warn" />
        <Stat label="Tokens" value={String(jobs.reduce((s, j) => s + j.tokens, 0))} />
      </div>

      <div className="tablewrap">
        <div className="tabletools">
          <span className="muted small">{jobs.length} run{jobs.length === 1 ? "" : "s"} · hosted executor · isolated & ephemeral</span>
          <div className="spacer" />
          {canManage && stuck > 0 && (
            <button className="iconbtn" onClick={reset} disabled={resetting}
              title="Mark stuck running/pending jobs as failed so you can Start Fleet to retry">
              {resetting ? "Resetting…" : `Reset ${stuck} stuck job${stuck === 1 ? "" : "s"}`}
            </button>
          )}
        </div>
        <table className="grid">
          <thead>
            <tr>
              <th>Issue</th><th>Status</th><th>Outcome</th><th>Files</th>
              <th>Diff</th><th>Tokens</th><th>Cost</th><th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id}>
                <td>
                  {j.issue_number != null ? <>#{j.issue_number} <span className="muted">{j.issue_title}</span></> : "—"}
                  {(j.error || j.veto_reason) && (
                    <div className={`small ${j.status === "failed" && j.error ? "error" : "stat-warn"}`}
                      style={{ marginTop: 3, maxWidth: 620 }}>
                      {j.status === "pr_opened" ? `unverified: ${j.veto_reason}`
                        : j.veto_reason ? `vetoed: ${j.veto_reason}` : j.error}
                    </div>
                  )}
                </td>
                <td>
                  <StatusPill status={j.status} />
                  {j.status === "running" && <RunningFor started={j.started_at} />}
                </td>
                <td className="muted">{j.outcome ?? "—"}</td>
                <td className="mono small">{j.files_changed.length ? j.files_changed.join(", ") : "—"}</td>
                <td className="mono small">{j.lines_added || j.lines_removed
                  ? <><span className="stat-good">+{j.lines_added}</span> <span className="stat-bad">−{j.lines_removed}</span></> : "—"}</td>
                <td>{j.tokens || "—"}</td>
                <td>{j.cost ? `$${j.cost.toFixed(4)}` : "—"}</td>
                <td className="small">
                  {j.pr_url ? (
                    <span className="mono">
                      {j.pr_url.startsWith("http")
                        ? <a href={j.pr_url} target="_blank" rel="noreferrer">PR ↗</a> : j.pr_url}
                      {j.tests_passed === false && <span className="pill pill-warn" style={{ marginLeft: 6 }}>unverified</span>}
                    </span>
                  ) : j.status === "vetoed" ? <span className="pill pill-warn" title={j.veto_reason ?? ""}>vetoed</span>
                    : j.error ? <span className="error" title={j.error}>error</span> : "—"}
                </td>
              </tr>
            ))}
            {jobs.length === 0 && <tr className="emptyrow"><td colSpan={8}>
              No fix runs yet. Runs appear here once the fleet processes issues on this org's repo.
            </td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Live elapsed time for a running job. A hosted fix (clone + agent + tests)
// normally finishes in a few minutes; past ~10 min it's likely stuck — flagged.
function RunningFor({ started }: { started: string | null }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  if (!started) return null;
  const secs = Math.max(0, Math.floor((Date.now() - new Date(started).getTime()) / 1000));
  const stuck = secs > 600;
  const label = secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`;
  return (
    <span className={`small ${stuck ? "error" : "muted"}`} style={{ marginLeft: 6 }}>
      {stuck ? `stuck? ${label}` : `· ${label}`}
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  const cls = status === "pr_opened" ? "pill-fleet"
    : status === "vetoed" ? "pill-warn"
    : status === "failed" ? "pill-escalate"
    : status === "running" ? "pill-accent" : "pill-muted";
  return <span className={`pill ${cls}`}>{status}</span>;
}

function Stat({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="stat">
      <div className={`stat-value ${cls ?? ""}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
