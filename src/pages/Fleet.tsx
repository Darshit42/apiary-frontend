import { useFleetHealth } from "../lib/queries";
import { AsyncBlock, Pill, fmtAge } from "../components/ui";

export function Fleet() {
  const q = useFleetHealth();
  return (
    <AsyncBlock query={q}>
      {(f) => (
        <div>
          <div className="fleetbar">
            <span className={f.timers_firing ? "pill pill-fleet" : "pill pill-escalate"}>
              {f.timers_firing ? "loop alive" : "LOOP STALLED"}
            </span>
            <span className="muted small">
              active {f.counts.active ?? 0} · working {f.counts.working ?? 0} · stuck {f.counts.stuck ?? 0}
              {" "}· dead {f.counts.dead ?? 0} · idle {f.counts.idle ?? 0}
            </span>
            <span className="muted small" style={{ marginLeft: "auto" }}>
              cycles:{" "}
              {f.cycles.map((c) => (
                <span key={c.component} className={c.stale ? "error" : ""}>
                  {c.component} {fmtAge(c.age_seconds)} ago{c.stale ? "(stale)" : ""} ·{" "}
                </span>
              ))}
            </span>
          </div>
          <table className="grid">
            <thead>
              <tr><th>Agent</th><th>State</th><th>Issue</th><th>Uptime</th><th>In state</th><th>Heartbeat age</th><th>Tokens</th><th>Nudges</th></tr>
            </thead>
            <tbody>
              {f.agents.map((a) => (
                <tr key={a.agent_id}>
                  <td>{a.agent_id}</td>
                  <td><Pill kind="state" value={a.state} /></td>
                  <td>{a.current_issue ?? "—"}</td>
                  <td>{a.state === "idle" ? "—" : fmtAge(a.uptime_seconds)}</td>
                  <td>{fmtAge(a.state_age_seconds)}</td>
                  <td className={(a.heartbeat_age_seconds ?? 0) > 120 ? "error" : ""}>{fmtAge(a.heartbeat_age_seconds)}</td>
                  <td>{a.tokens_since_last_pr}</td>
                  <td>{a.nudges}</td>
                </tr>
              ))}
              {f.agents.length === 0 && <tr><td colSpan={8} className="muted">No agents.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </AsyncBlock>
  );
}
