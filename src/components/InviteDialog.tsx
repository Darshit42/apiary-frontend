import { useState } from "react";
import { useAuthActions } from "../lib/auth";

// Owner/admin invite flow. Backend enforces the role; this UI is only shown to
// owner/admin. No mail provider yet, so we surface the token to copy.
export function InviteDialog({ onClose }: { onClose: () => void }) {
  const auth = useAuthActions();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [token, setToken] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const inv = await auth.createInvite(email, role);
      setToken(inv?.token ?? "(sent)");
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div className="modalback" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="brand" style={{ fontSize: 16, marginBottom: 10 }}>Invite a teammate</div>
        {token ? (
          <>
            <div className="muted small">Invite created. Share this token (no mailer yet):</div>
            <div className="mono authinput" style={{ wordBreak: "break-all", marginTop: 8 }}>{token}</div>
            <button className="authbtn" onClick={onClose}>Done</button>
          </>
        ) : (
          <form onSubmit={send}>
            <label className="authlabel">Email</label>
            <input className="authinput" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
            <label className="authlabel">Role</label>
            <select className="authinput" value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "member")}>
              <option value="member">member (read-only)</option>
              <option value="admin">admin (manage + invite)</option>
            </select>
            {err && <div className="autherr">{err}</div>}
            <button className="authbtn" type="submit">Create invite</button>
          </form>
        )}
      </div>
    </div>
  );
}
