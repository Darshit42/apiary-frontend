import { useState } from "react";
import { useMe, useAuthActions } from "../lib/auth";

// Identity controls in the header: org switcher (multi-org users), current role,
// an Invite action gated to owner/admin, and logout. The backend enforces all of
// this too — hiding the invite button is UX, not the security boundary.
export function AccountBar() {
  const me = useMe();
  const auth = useAuthActions();
  const [inviteOpen, setInviteOpen] = useState(false);

  if (!me.data) return null;
  const { memberships, current_org_id, email } = me.data;
  const current = memberships.find((m) => m.org_id === current_org_id) ?? memberships[0];
  const role = current?.role ?? "member";
  const canInvite = role === "owner" || role === "admin";

  return (
    <div className="who">
      {memberships.length > 1 ? (
        <select className="orgselect" value={current_org_id ?? ""}
          onChange={(e) => auth.switchOrg(e.target.value)}>
          {memberships.map((m) => (
            <option key={m.org_id} value={m.org_id}>{m.org_name}</option>
          ))}
        </select>
      ) : (
        <span className="small">{current?.org_name}</span>
      )}
      <span className={`pill pill-${role === "member" ? "muted" : "fleet"}`}>{role}</span>
      <span className="muted small">{email}</span>
      {canInvite && (
        <button className="tab" onClick={() => setInviteOpen(true)}>Invite</button>
      )}
      <button className="tab" onClick={() => auth.logout()}>Sign out</button>
      {inviteOpen && <InviteDialog onClose={() => setInviteOpen(false)} />}
    </div>
  );
}

function InviteDialog({ onClose }: { onClose: () => void }) {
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
      // No mail provider yet: surface the invite token to copy into a link.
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
