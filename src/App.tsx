import { useState } from "react";
import { MetricsStrip } from "./components/MetricsStrip";
import { RunHealthStrip } from "./components/RunHealthStrip";
import { CostTrend } from "./components/CostTrend";
import { AccountBar } from "./components/AccountBar";
import { Fleet } from "./pages/Fleet";
import { Queue } from "./pages/Queue";
import { Decisions } from "./pages/Decisions";
import { Attempts } from "./pages/Attempts";
import { Activity } from "./pages/Activity";
import { AuthPage } from "./pages/AuthPage";
import { Workspace } from "./pages/Workspace";
import { useHealth } from "./lib/queries";
import { useMe } from "./lib/auth";
import { useWorkspaces } from "./lib/workspace";

const ENGINE_TABS = ["Fleet", "Activity", "Queue", "Decisions", "Attempts"] as const;
type Tab = "Workspace" | (typeof ENGINE_TABS)[number];

function HeaderBar() {
  const health = useHealth();
  const engineOk = health.data?.engine_reachable;
  return (
    <header className="topbar">
      <div className="brand">🐝 Apiary <span className="muted small">dashboard</span></div>
      <div className="who">
        <span className={engineOk ? "dot dot-ok" : "dot dot-bad"} />
        <span className="muted small">engine {engineOk ? "online" : "offline"}</span>
        <AccountBar />
      </div>
    </header>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<Tab>("Workspace");
  const ws = useWorkspaces();
  // Engine activity is meaningful only once a repo is connected AND a fleet is
  // assigned. Until then we show onboarding (the Workspace tab) rather than the
  // shared engine's data — an org never sees data that isn't set up as theirs.
  const ready = (ws.data ?? []).some((w) => w.connection.connected && w.assigned_fleet);
  const engineOn = tab !== "Workspace";

  return (
    <div className="app">
      <HeaderBar />
      {ready && engineOn && (
        <>
          <RunHealthStrip />
          <MetricsStrip />
          <CostTrend />
        </>
      )}
      <nav className="tabs">
        <button className={tab === "Workspace" ? "tab tab-active" : "tab"}
          onClick={() => setTab("Workspace")}>Workspace</button>
        {ENGINE_TABS.map((t) => (
          <button key={t} className={t === tab ? "tab tab-active" : "tab"}
            disabled={!ready} title={ready ? "" : "Connect a repo and assign a fleet first"}
            onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <main className="content">
        {tab === "Workspace" && <Workspace />}
        {ready && tab === "Fleet" && <Fleet />}
        {ready && tab === "Activity" && <Activity />}
        {ready && tab === "Queue" && <Queue />}
        {ready && tab === "Decisions" && <Decisions />}
        {ready && tab === "Attempts" && <Attempts />}
      </main>
      <footer className="foot muted small">
        Read-only dashboard. Approvals / write-back are a later stage. Frontend → backend only.
      </footer>
    </div>
  );
}

// AuthGate: unauthenticated visitors get the login/signup page; the dashboard is
// only mounted for a live session. useMe is the gate (a 401 -> null -> AuthPage).
export default function App() {
  const me = useMe();
  if (me.isLoading) {
    return <div className="app"><div className="pad muted">Loading…</div></div>;
  }
  if (!me.data) return <AuthPage />;
  return <Dashboard />;
}
