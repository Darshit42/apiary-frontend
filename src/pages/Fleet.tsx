import { useFleetHealth } from "../lib/queries";
import { AsyncBlock, Pill, fmtAge } from "../components/ui";

// Agent slots table. Rendered inside a .tablewrap by the caller; a compact
// tabletools header carries the live counts (run-health/cycles live on the
// Metrics page, so we don't repeat them here).
export function Fleet() {
  const q = useFleetHealth();
  return (
    <AsyncBlock query={q}>
      {(f) => (
        <>
          <div className="tabletools">
            <span className={f.timers_firing ? "pill pill-fleet" : "pill pill-escalate"}>
              {f.timers_firing ? "loop alive" : "LOOP STALLED"}
            </span>
            <span className="muted small">
              {f.counts.working ?? 0} working · {f.counts.idle ?? 0} idle
              {" "}· {f.counts.stuck ?? 0} stuck · {f.counts.dead ?? 0} dead
            </span>
            <div className="spacer" />
            <span className="muted small">{f.agents.length} agent{f.agents.length === 1 ? "" : "s"}</span>
          </div>
          <table className="grid">
            <thead>
              <tr><th>Agent</th><th>State</th><th>Issue</th><th>Uptime</th><th>In state</th><th>Heartbeat</th><th>Tokens</th><th>Nudges</th></tr>
            </thead>
            <tbody>
              {f.agents.map((a) => (
                <tr key={a.agent_id}>
                  <td className="mono">{a.agent_id}</td>
                  <td><Pill kind="state" value={a.state} /></td>
                  <td>{a.current_issue != null ? `#${a.current_issue}` : "—"}</td>
                  <td>{a.state === "idle" ? "—" : fmtAge(a.uptime_seconds)}</td>
                  <td>{fmtAge(a.state_age_seconds)}</td>
                  <td className={(a.heartbeat_age_seconds ?? 0) > 120 ? "error" : ""}>{fmtAge(a.heartbeat_age_seconds)}</td>
                  <td>{a.tokens_since_last_pr}</td>
                  <td>{a.nudges}</td>
                </tr>
              ))}
              {f.agents.length === 0 && <tr className="emptyrow"><td colSpan={8}>No agents.</td></tr>}
            </tbody>
          </table>
        </>
      )}
    </AsyncBlock>
  );
}
