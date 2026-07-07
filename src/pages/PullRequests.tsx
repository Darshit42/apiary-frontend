import { useAttempts } from "../lib/queries";
import { AsyncBlock } from "../components/ui";

// Pull requests the fleet has opened — the attempts that produced a PR, surfaced
// as a first-class view (derived from the attempts data, PR-first).
export function PullRequests() {
  const q = useAttempts();
  return (
    <AsyncBlock query={q}>
      {(attempts) => {
        const withPr = attempts.filter((a) => a.pr_url);
        return (
          <div className="tablewrap">
            <div className="tabletools">
              <span className="muted small">{withPr.length} pull request{withPr.length === 1 ? "" : "s"} opened by the fleet</span>
            </div>
            <table className="grid">
              <thead>
                <tr><th>Issue</th><th>PR</th><th>Agent</th><th>Outcome</th><th>Tests</th><th>Tokens</th><th>Cost</th></tr>
              </thead>
              <tbody>
                {withPr.map((a, idx) => (
                  <tr key={`${a.issue_number}-${idx}`}>
                    <td>#{a.issue_number}</td>
                    <td><a href={a.pr_url!} target="_blank" rel="noreferrer">{prLabel(a.pr_url!)}</a></td>
                    <td>{a.agent_id}</td>
                    <td>
                      <span className={a.outcome === "merged" ? "pill pill-fleet"
                        : a.outcome === "pr_opened" ? "pill pill-accent" : "pill pill-muted"}>
                        {a.outcome}
                      </span>
                    </td>
                    <td>{a.tests_passed === 1 ? "✓" : a.tests_passed === 0 ? "✗" : "—"}</td>
                    <td>{a.tokens_used}</td>
                    <td>${a.cost_estimate.toFixed(4)}</td>
                  </tr>
                ))}
                {withPr.length === 0 && <tr className="emptyrow"><td colSpan={7}>No pull requests opened yet.</td></tr>}
              </tbody>
            </table>
          </div>
        );
      }}
    </AsyncBlock>
  );
}

function prLabel(url: string): string {
  const m = url.match(/\/pull\/(\d+)/);
  return m ? `PR #${m[1]}` : "PR";
}
