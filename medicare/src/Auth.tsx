import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { Modal, ErrorMessage } from "./ui";
import { api, type User } from "./api";
import { useApp } from "./context";
export function Auth() {
  const { setAuthOpen, authenticated } = useApp();
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const r = await api<{ user: User }>(
        "/auth/" + (register ? "register" : "login"),
        "POST",
        {
          email: f.get("email"),
          password: f.get("password"),
          ...(register ? { name: f.get("name") } : {}),
        },
      );
      await authenticated(r.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={register ? "Your journey starts here" : "Welcome back"}
      onClose={() => setAuthOpen(false)}
    >
      <p className="muted">
        Save hospitals, build travel plans and keep everything together.
      </p>
      <form onSubmit={submit} className="stack">
        {register && (
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
            />
          </label>
        )}
        <label>
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        <label htmlFor="auth-password">Password</label>
        <div>
          <input
            id="auth-password"
            style={{ width: "100%" }}
            type="password"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
            required
            minLength={12}
            maxLength={128}
          />
          {register && (
            <span className="hint">
              At least 12 characters. Use a unique password.
            </span>
          )}
        </div>
        <ErrorMessage message={error} />
        <button className="button" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="auth-toggle">
        {register ? "Already have an account?" : "New to MedicareIndia?"}{" "}
        <button
          className="text-button"
          onClick={() => {
            setRegister(!register);
            setError("");
          }}
        >
          {register ? "Sign in" : "Create an account"}
        </button>
      </p>
      <p className="privacy-note">
        <LockKeyhole size={14} /> Your plans are private to your account. Please
        keep medical records with your hospital.
      </p>
    </Modal>
  );
}
