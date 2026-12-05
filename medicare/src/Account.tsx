import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, LogOut, LockKeyhole, Trash2 } from "lucide-react";
import { api, downloadJson } from "./api";
import { useApp } from "./context";
import { Empty, ErrorMessage, Modal } from "./ui";
export function Account() {
  const app = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState(""),
    [deleting, setDeleting] = useState(false),
    [busy, setBusy] = useState(false);
  async function exportData() {
    try {
      downloadJson(await api("/account/export"), "medicare-india-account.json");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function deleteAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget);
      await api("/auth/account", "DELETE", { password: f.get("password") });
      app.setUser(null);
      app.setFavorites([]);
      setDeleting(false);
      app.setNotice("Your account, journeys and shortlist have been deleted.");
      navigate("/");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (app.loading)
    return (
      <section className="section">
        <p role="status">Loading your account…</p>
      </section>
    );
  if (!app.user)
    return (
      <section className="section">
        <Empty title="Your own space for the journey">
          <button className="button" onClick={() => app.setAuthOpen(true)}>
            Sign in or create an account
          </button>
        </Empty>
      </section>
    );
  return (
    <section className="section account-page">
      <div className="eyebrow">YOUR ACCOUNT</div>
      <h1>Hello, {app.user.name.split(" ")[0]}.</h1>
      <p className="lead">
        A little space to keep your plans and your options together.
      </p>
      <div className="account-grid">
        <div className="card account-card">
          <LockKeyhole size={25} />
          <h2>Your profile</h2>
          <p>
            <strong>{app.user.name}</strong>
            <br />
            {app.user.email}
          </p>
          <Link to="/journey" className="button">
            Open my journeys
          </Link>
          <Link to="/saved" className="button secondary">
            View my shortlist
          </Link>
          <button
            className="text-button"
            onClick={() => app.logout().catch((e) => setError(e.message))}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
        <div className="card account-card">
          <Download size={25} />
          <h2>Your data, your choice</h2>
          <p>Download your profile, shortlist and saved plans as JSON.</p>
          <button className="button secondary" onClick={exportData}>
            <Download size={17} />
            Export my data
          </button>
          <p>
            Deleting your account removes your active account data and signs you
            out on all devices.
          </p>
          <button
            className="text-button danger"
            onClick={() => setDeleting(true)}
          >
            <Trash2 size={16} />
            Delete my account
          </button>
          <Link to="/privacy">Read the privacy information</Link>
        </div>
      </div>
      <ErrorMessage message={error} />
      {deleting && (
        <Modal title="Delete your account?" onClose={() => setDeleting(false)}>
          <p>
            All saved journeys and shortlist items will be deleted. Export
            anything you want to keep before continuing.
          </p>
          <form className="stack" onSubmit={deleteAccount}>
            <label>
              Confirm your password
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                maxLength={128}
              />
            </label>
            <ErrorMessage message={error} />
            <button className="button danger-button" disabled={busy}>
              {busy ? "Deleting…" : "Permanently delete account"}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => setDeleting(false)}
            >
              Keep my account
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
