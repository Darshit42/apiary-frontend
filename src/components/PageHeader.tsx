import type { WorkspaceOut } from "../lib/workspace";

// Identity header repeated on every engine page so you always know which repo's
// fleet you're looking at.
export function PageHeader({ crumb, title, ws }: { crumb: string; title: string; ws: WorkspaceOut }) {
  return (
    <div>
      <div className="crumbs">{crumb}</div>
      <div className="pagehead">
        <div className="pagehead-main">
          <h1>{title}</h1>
          <div className="sub">
            <span className="muted">{ws.name}</span>
            {ws.repo_slug && <span className="repo-chip mono">⎇ {ws.repo_slug}</span>}
            {ws.assigned_fleet && <span className="pill pill-accent">{ws.assigned_fleet.tier}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
