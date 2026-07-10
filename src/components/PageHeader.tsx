import type { WorkspaceOut } from "../lib/workspace";
import { RefreshButton } from "./RefreshButton";

// Identity header repeated on every engine page so you always know which repo's
// fleet you're looking at. `live` labels whether the view auto-updates.
export function PageHeader({ crumb, title, ws, live = true }:
  { crumb: string; title: string; ws: WorkspaceOut; live?: boolean }) {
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
        <div className="row" style={{ gap: 8 }}>
          <span className="muted small live-tag">
            <span className={live ? "live-dot" : "live-dot off"} />
            {live ? "live" : "manual"}
          </span>
          <RefreshButton />
        </div>
      </div>
    </div>
  );
}
