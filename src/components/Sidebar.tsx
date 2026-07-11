import { useState } from "react";
import type { Me } from "../api/client";
import type { WorkspaceOut } from "../lib/workspace";
import { useAuthActions } from "../lib/auth";
import { InviteDialog } from "./InviteDialog";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export type View =
  | "overview" | "workspace" | "jobs" | "queue"
  | "timeline" | "pulls" | "decisions" | "attempts"
  | "metrics";

type NavItem = { id: View; label: string; ico: string; needsReady?: boolean };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Fleet", items: [
    { id: "overview", label: "Overview", ico: "◎" },
    { id: "workspace", label: "Workspace", ico: "⚙" },
    { id: "jobs", label: "Fix Jobs", ico: "▸", needsReady: true },
    { id: "queue", label: "Queue", ico: "≡", needsReady: true },
  ] },
  { group: "Activity", items: [
    { id: "timeline", label: "Timeline", ico: "⌁", needsReady: true },
    { id: "pulls", label: "Pull Requests", ico: "⇡", needsReady: true },
    { id: "decisions", label: "Decisions", ico: "⚖", needsReady: true },
    { id: "attempts", label: "Attempts", ico: "↻", needsReady: true },
  ] },
  { group: "Analytics", items: [
    { id: "metrics", label: "Metrics", ico: "▤", needsReady: true },
  ] },
];

export function Sidebar({
  me, workspaces, selected, onSelectWorkspace, view, setView, ready, engineOnline,
}: {
  me: Me;
  workspaces: WorkspaceOut[];
  selected: WorkspaceOut | undefined;
  onSelectWorkspace: (id: string) => void;
  view: View;
  setView: (v: View) => void;
  ready: boolean;
  engineOnline: boolean;
}) {
  const auth = useAuthActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const current = me.memberships.find((m) => m.org_id === me.current_org_id) ?? me.memberships[0];
  const role = current?.role ?? "member";
  const canManage = role === "owner" || role === "admin";
  const orgName = current?.org_name ?? "—";
  const wsName = selected?.name ?? "No workspace";
  const wsRepo = selected?.repo_slug ?? "no repo connected";

  return (
    <aside className="sidebar">
      <div className="side-brand">
        <span className="logo-mark"><Logo size={24} /></span>
        <span className="word">apiary</span>
        <span className="spacer" />
        <ThemeToggle />
      </div>

      {/* Workspace / org switcher — the anchor for everything below */}
      <div className="switcher">
        <button className="switcher-btn" onClick={() => setMenuOpen((o) => !o)}>
          <span className="switcher-avatar">{(wsName[0] ?? "W").toUpperCase()}</span>
          <span className="switcher-body">
            <span className="switcher-name">{wsName}</span>
            <span className="switcher-repo">{wsRepo}</span>
          </span>
          <span className="switcher-caret">▾</span>
        </button>
        {menuOpen && (
          <div className="switcher-menu">
            <div className="switcher-group">{orgName} · workspaces</div>
            {workspaces.length === 0 && <div className="switcher-item muted">No workspaces</div>}
            {workspaces.map((w) => (
              <button key={w.id} className={`switcher-item ${w.id === selected?.id ? "active" : ""}`}
                onClick={() => { onSelectWorkspace(w.id); setMenuOpen(false); }}>
                <span className="switcher-avatar" style={{ width: 22, height: 22, fontSize: 11 }}>
                  {(w.name[0] ?? "W").toUpperCase()}
                </span>
                <span className="switcher-body">
                  <span className="switcher-name">{w.name}</span>
                  <span className="switcher-repo">{w.repo_slug ?? "no repo"}</span>
                </span>
                {w.id === selected?.id && <span className="tick">✓</span>}
              </button>
            ))}
            {me.memberships.length > 1 && (
              <>
                <div className="switcher-group">Switch organization</div>
                {me.memberships.map((m) => (
                  <button key={m.org_id}
                    className={`switcher-item ${m.org_id === me.current_org_id ? "active" : ""}`}
                    onClick={() => { auth.switchOrg(m.org_id); setMenuOpen(false); }}>
                    <span className="switcher-body">
                      <span className="switcher-name">{m.org_name}</span>
                      <span className="switcher-repo">{m.role}</span>
                    </span>
                    {m.org_id === me.current_org_id && <span className="tick">✓</span>}
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      <nav className="nav">
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="nav-group">{g.group}</div>
            {g.items.map((it) => {
              const disabled = it.needsReady && !ready;
              return (
                <button key={it.id}
                  className={`nav-item ${view === it.id ? "active" : ""}`}
                  disabled={disabled}
                  title={disabled ? "Connect a repo and assign a fleet first" : ""}
                  onClick={() => setView(it.id)}>
                  <span className="ico">{it.ico}</span>{it.label}
                </button>
              );
            })}
          </div>
        ))}
        <div className="nav-group">Engine</div>
        <div className="nav-item" style={{ cursor: "default" }}>
          <span className="ico">{engineOnline ? "🟢" : "🔴"}</span>
          <span className="muted small">{engineOnline ? "engine online" : "engine offline"}</span>
        </div>
      </nav>

      <div className="side-user">
        <span className="side-avatar">{(me.email[0] ?? "?").toUpperCase()}</span>
        <div className="side-user-body">
          <div className="side-email" title={me.email}>{me.email}</div>
          <span className={`pill pill-${role === "member" ? "muted" : "fleet"}`}>{role}</span>
        </div>
        {canManage && <button className="iconbtn" onClick={() => setInviteOpen(true)}>Invite</button>}
        <button className="iconbtn" onClick={() => auth.logout()}>Sign out</button>
      </div>

      {inviteOpen && <InviteDialog onClose={() => setInviteOpen(false)} />}
    </aside>
  );
}
