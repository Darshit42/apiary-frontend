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
import { useHealth } from "./lib/queries";
import { useMe } from "./lib/auth";

const TABS = ["Fleet", "Activity", "Queue", "Decisions", "Attempts"] as const;
type Tab = (typeof TABS)[number];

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
  const [tab, setTab] = useState<Tab>("Queue");
  return (
    <div className="app">
      <HeaderBar />
      <RunHealthStrip />
      <MetricsStrip />
      <CostTrend />
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "tab tab-active" : "tab"} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <main className="content">
        {tab === "Fleet" && <Fleet />}
        {tab === "Activity" && <Activity />}
        {tab === "Queue" && <Queue />}
        {tab === "Decisions" && <Decisions />}
        {tab === "Attempts" && <Attempts />}
      </main>
      <footer className="foot muted small">
        Read-only. Approvals / write-back are a later stage. Frontend → backend only.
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
