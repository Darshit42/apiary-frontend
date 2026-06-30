import { useFleet } from "../lib/queries";
import { AsyncBlock, Pill } from "../components/ui";

export function Fleet() {
  const q = useFleet();
  return (
    <AsyncBlock query={q}>
      {(agents) => (
        <table className="grid">
          <thead>
            <tr><th>Agent</th><th>State</th><th>Issue</th><th>Heartbeat</th><th>Tokens</th><th>Nudges</th></tr>
          </thead>
          <tbody>
            {agents.map((a) => (
              <tr key={a.agent_id}>
                <td>{a.agent_id}</td>
                <td><Pill kind="state" value={a.state} /></td>
                <td>{a.current_issue ?? "—"}</td>
                <td className="muted">{a.last_heartbeat ?? "—"}</td>
                <td>{a.tokens_since_last_pr}</td>
                <td>{a.nudges}</td>
              </tr>
            ))}
            {agents.length === 0 && <tr><td colSpan={6} className="muted">No agents.</td></tr>}
          </tbody>
        </table>
      )}
    </AsyncBlock>
  );
}
