import { useState } from "react";
import { useAuthActions } from "../lib/auth";
import { Logo } from "../components/Logo";

// Shown to unauthenticated visitors (see AuthGate). Login + public signup in one
// card. On success, useMe is invalidated and the dashboard renders.
export function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [inviteToken, setInviteToken] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const auth = useAuthActions();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      if (mode === "login") {
        await auth.login(email, password);
      } else {
        await auth.signup({
          email,
          password,
          org_name: orgName || undefined,
          invite_token: inviteToken || undefined,
        });
      }
      // On success the AuthGate swaps to the dashboard automatically.
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="authwrap">
      <form className="authcard" onSubmit={submit}>
        <div className="auth-logo">
          <Logo size={48} network />
          <div className="brand">apiary</div>
        </div>
        <div className="muted small" style={{ marginBottom: 16, textAlign: "center" }}>
          {mode === "login" ? "Sign in to your dashboard" : "Create your account"}
        </div>

        <label className="authlabel">Email</label>
        <input className="authinput" type="email" autoComplete="username" required
          value={email} onChange={(e) => setEmail(e.target.value)} />

        <label className="authlabel">Password</label>
        <input className="authinput" type="password" required minLength={mode === "signup" ? 8 : 1}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password} onChange={(e) => setPassword(e.target.value)} />

        {mode === "signup" && (
          <>
            <label className="authlabel">
              Organization name <span className="muted small">(optional)</span>
            </label>
            <input className="authinput" type="text" placeholder="Acme Inc"
              value={orgName} onChange={(e) => setOrgName(e.target.value)} />

            <label className="authlabel">
              Invite token <span className="muted small">(optional — to join an existing org)</span>
            </label>
            <input className="authinput mono" type="text" placeholder=""
              value={inviteToken} onChange={(e) => setInviteToken(e.target.value)} />
          </>
        )}

        {err && <div className="autherr">{err}</div>}

        <button className="authbtn" type="submit" disabled={busy}>
          {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <div className="muted small" style={{ marginTop: 14, textAlign: "center" }}>
          {mode === "login" ? "New to Apiary?" : "Already have an account?"}{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); setErr(null);
            setMode(mode === "login" ? "signup" : "login"); }}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </a>
        </div>
      </form>
    </div>
  );
}
