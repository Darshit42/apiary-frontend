import { useAttempts } from "../lib/queries";
import { AsyncBlock } from "../components/ui";

export function Attempts() {
  const q = useAttempts();
  return (
    <AsyncBlock query={q}>
      {(attempts) => (
        <table className="grid">
          <thead>
            <tr><th>#</th><th>Agent</th><th>Outcome</th><th>PR</th><th>Tests</th><th>Tokens</th><th>Cost</th></tr>
          </thead>
          <tbody>
            {attempts.map((a, idx) => (
              <tr key={`${a.issue_number}-${idx}`}>
                <td>#{a.issue_number}</td>
                <td>{a.agent_id}</td>
                <td>
                  <span className={a.outcome === "pr_opened" || a.outcome === "merged" ? "pill pill-fleet" : "pill pill-muted"}>
                    {a.outcome}
                  </span>
                  {a.hit_token_cap ? <span className="pill pill-escalate">cap</span> : null}
                </td>
                <td>{a.pr_url ? <a href={a.pr_url} target="_blank" rel="noreferrer">PR</a> : "—"}</td>
                <td>{a.tests_passed === 1 ? "✓" : a.tests_passed === 0 ? "✗" : "—"}</td>
                <td>{a.tokens_used}</td>
                <td>${a.cost_estimate.toFixed(4)}</td>
              </tr>
            ))}
            {attempts.length === 0 && <tr><td colSpan={7} className="muted">No attempts.</td></tr>}
          </tbody>
        </table>
      )}
    </AsyncBlock>
  );
}
