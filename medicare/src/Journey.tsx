import { useEffect, useState, type FormEvent } from "react";
import { Link, useBlocker, useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  Check,
  ClipboardList,
  Download,
  Plus,
  Save as SaveIcon,
  Trash2,
  Wallet,
  Printer,
} from "lucide-react";
import {
  hospitals,
  doctors,
  treatments,
  stays,
  cities,
} from "../shared/catalog";
import {
  budgetTotal,
  checklist,
  emptyPlan,
  planSchema,
  type Plan,
  type PlanInput,
} from "../shared/plans";
import { api, downloadJson } from "./api";
import { useApp } from "./context";
import { ErrorMessage, Modal } from "./ui";
const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
function initial(params: URLSearchParams) {
  const p = emptyPlan();
  const doctor = doctors.find((d) => d.id === params.get("doctor"));
  const hospital = hospitals.find(
    (h) => h.id === (params.get("hospital") || doctor?.hospitalId),
  );
  const stay = stays.find((s) => s.id === params.get("stay"));
  const treatment = treatments.find((t) => t.id === params.get("treatment"));
  p.city = hospital?.city || stay?.city || "";
  p.hospitalId = hospital?.id || "";
  p.doctorId = doctor?.id || "";
  p.stayId = stay?.id || "";
  p.treatmentId = treatment?.id || "";
  return p;
}
export function Journey() {
  const app = useApp();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<PlanInput>(() => initial(params)),
    [saved, setSaved] = useState<Plan[]>([]),
    [active, setActive] = useState<Plan | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false),
    [dirty, setDirty] = useState(false),
    [deleting, setDeleting] = useState(false),
    [switchTo, setSwitchTo] = useState<Plan | "new" | null>(null);
  const blocker = useBlocker(dirty);
  useEffect(() => {
    let live = true;
    if (!app.user) {
      setSaved([]);
      setActive(null);
      return;
    }
    setLoading(true);
    api<{ plans: Plan[] }>("/plans")
      .then((r) => {
        if (live) setSaved(r.plans);
      })
      .catch((e) => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [app.user]);
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  function change<K extends keyof PlanInput>(key: K, value: PlanInput[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setDirty(true);
  }
  function load(plan: Plan | "new") {
    if (plan === "new") {
      setDraft(emptyPlan());
      setActive(null);
    } else {
      const { id: _id, version: _v, updatedAt: _u, ...data } = plan;
      setDraft(data);
      setActive(plan);
    }
    setDirty(false);
    setError("");
    setSwitchTo(null);
  }
  function requestLoad(plan: Plan | "new") {
    if (dirty) setSwitchTo(plan);
    else load(plan);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = planSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (!app.requireUser()) return;
    setBusy(true);
    try {
      const r = await api<{ plan: Plan }>(
        active ? "/plans/" + active.id : "/plans",
        active ? "PUT" : "POST",
        { data: parsed.data, ...(active ? { version: active.version } : {}) },
      );
      setActive(r.plan);
      setSaved((s) => [r.plan, ...s.filter((p) => p.id !== r.plan.id)]);
      setDirty(false);
      app.setNotice("Journey saved to your account.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!active) return;
    setBusy(true);
    try {
      await api("/plans/" + active.id, "DELETE", {});
      setSaved((s) => s.filter((p) => p.id !== active.id));
      load("new");
      setDeleting(false);
      app.setNotice("Journey deleted.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const totals = budgetTotal(draft);
  const hospital = hospitals.find((h) => h.id === draft.hospitalId);
  const stay = stays.find((s) => s.id === draft.stayId);
  const selectedDoctors = doctors.filter(
    (d) => d.hospitalId === draft.hospitalId,
  );
  return (
    <>
      <section className="page-intro planner-intro">
        <div className="eyebrow">A PLAN THAT BELONGS TO YOU</div>
        <h1>Your journey, brought together.</h1>
        <p>
          Make room for the practical things. Choose your care team, map out
          your visit and keep track of the next step.
        </p>
      </section>
      <section className="section planner">
        <aside className="journey-nav">
          <div className="section-heading">
            <h3>My journeys</h3>
            <button
              className="icon-button"
              onClick={() => requestLoad("new")}
              aria-label="Create a new journey"
            >
              <Plus size={20} />
            </button>
          </div>
          {loading ? (
            <p role="status">Loading saved journeys…</p>
          ) : saved.length ? (
            saved.map((p) => (
              <button
                className={
                  "journey-item " + (active?.id === p.id ? "selected" : "")
                }
                key={p.id}
                onClick={() => requestLoad(p)}
              >
                <ClipboardList size={18} />
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.city || "Destination to choose"}</small>
                </span>
              </button>
            ))
          ) : (
            <p className="hint">
              {app.user
                ? "Your saved journeys will appear here."
                : "Sign in to save and revisit your journeys."}
            </p>
          )}
          <div className="planner-help">
            <CalendarDays size={24} />
            <h3>Start with a conversation.</h3>
            <p>
              Get a specialist opinion and a written estimate before confirming
              dates or making travel payments.
            </p>
            <Link to="/resources">Explore the travel guide</Link>
          </div>
        </aside>
        <form className="journey-form" onSubmit={save}>
          <div className="journey-status">
            <span className="eyebrow">
              {active ? "SAVED JOURNEY" : "NEW JOURNEY"}
            </span>
            <span className={dirty ? "unsaved" : "muted"}>
              {dirty
                ? "Unsaved changes"
                : active
                  ? "Saved " +
                    new Date(active.updatedAt).toLocaleDateString("en-GB")
                  : "Not saved yet"}
            </span>
          </div>
          <label className="journey-title">
            Journey name
            <input
              value={draft.name}
              required
              maxLength={100}
              onChange={(e) => change("name", e.target.value)}
            />
          </label>
          <p className="hint">
            This workspace is for travel planning. Keep medical records and
            passport details with your hospital.
          </p>
          <section className="form-section">
            <h2>
              <StethoscopeIcon /> Your care & destination
            </h2>
            <div className="form-grid">
              <label>
                Destination
                <select
                  value={draft.city}
                  onChange={(e) => {
                    setDraft((d) => ({
                      ...d,
                      city: e.target.value,
                      hospitalId: "",
                      doctorId: "",
                      stayId: "",
                    }));
                    setDirty(true);
                  }}
                >
                  <option value="">Choose a city</option>
                  {cities.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Care area
                <select
                  value={draft.treatmentId}
                  onChange={(e) => change("treatmentId", e.target.value)}
                >
                  <option value="">Still exploring</option>
                  {treatments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Hospital
                <select
                  value={draft.hospitalId}
                  onChange={(e) => {
                    const h = hospitals.find((h) => h.id === e.target.value);
                    setDraft((d) => ({
                      ...d,
                      hospitalId: e.target.value,
                      doctorId: "",
                      city: h?.city || d.city,
                      stayId: h && h.city !== d.city ? "" : d.stayId,
                    }));
                    setDirty(true);
                  }}
                >
                  <option value="">Choose a hospital</option>
                  {hospitals
                    .filter((h) => !draft.city || h.city === draft.city)
                    .map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Specialist
                <select
                  disabled={!draft.hospitalId}
                  value={draft.doctorId}
                  onChange={(e) => change("doctorId", e.target.value)}
                >
                  <option value="">
                    {selectedDoctors.length
                      ? "Choose a specialist (optional)"
                      : "Confirm with the hospital"}
                  </option>
                  {selectedDoctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {hospital && (
              <a
                className="provider-link"
                href={hospital.internationalUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open {hospital.name} official patient information
              </a>
            )}
          </section>
          <section className="form-section">
            <h2>
              <CalendarDays size={20} /> Your travel details
            </h2>
            <div className="form-grid">
              <label>
                Planned arrival
                <input
                  type="date"
                  value={draft.arrival}
                  onChange={(e) => change("arrival", e.target.value)}
                />
              </label>
              <label>
                Planned departure
                <input
                  type="date"
                  min={draft.arrival || undefined}
                  value={draft.departure}
                  onChange={(e) => change("departure", e.target.value)}
                />
              </label>
              <label>
                Travelers, including you
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={draft.travelers}
                  onChange={(e) => change("travelers", Number(e.target.value))}
                />
              </label>
              <label>
                Accommodation lead
                <select
                  value={draft.stayId}
                  onChange={(e) => {
                    const s = stays.find((s) => s.id === e.target.value);
                    setDraft((d) => ({
                      ...d,
                      stayId: e.target.value,
                      city: s?.city || d.city,
                    }));
                    setDirty(true);
                  }}
                >
                  <option value="">Choose later</option>
                  {stays
                    .filter((s) => !draft.city || s.city === draft.city)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <p className="hint">
              These are your planning dates. Your treating team must advise on
              recovery and fitness to fly.
            </p>
            {stay && (
              <a
                className="provider-link"
                href={stay.source.url}
                target="_blank"
                rel="noreferrer"
              >
                Confirm rates and accessibility with {stay.name}
              </a>
            )}
          </section>
          <section className="form-section">
            <h2>
              <Wallet size={20} /> A budget without surprises
            </h2>
            <p className="muted">
              Enter your own quotes in Indian rupees (INR). Zero means you
              haven’t added an amount yet.
            </p>
            <div className="form-grid budget-fields">
              {(
                [
                  { key: "treatment", label: "Hospital quote (total)" },
                  { key: "nightly", label: "Accommodation per night" },
                  { key: "flights", label: "Flights for all travelers" },
                  { key: "transport", label: "Local transport (total)" },
                  { key: "other", label: "Other travel costs" },
                  { key: "contingency", label: "Contingency (%)" },
                ] as const
              ).map((f) => (
                <label key={f.key}>
                  {f.label}
                  <div className="money-input">
                    <span>{f.key === "contingency" ? "%" : "₹"}</span>
                    <input
                      type="number"
                      min={0}
                      max={
                        f.key === "contingency"
                          ? 100
                          : f.key === "treatment"
                            ? 1e8
                            : f.key === "flights" || f.key === "other"
                              ? 1e7
                              : 1e6
                      }
                      step="any"
                      required
                      value={draft.budget[f.key]}
                      onChange={(e) =>
                        change("budget", {
                          ...draft.budget,
                          [f.key]: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </label>
              ))}
            </div>
            <div className="budget-summary">
              <div>
                <span>Accommodation</span>
                <strong>
                  {totals.nights} nights ·{" "}
                  {money(totals.nights * draft.budget.nightly)}
                </strong>
              </div>
              <div>
                <span>Contingency reserve</span>
                <strong>{money(totals.contingency)}</strong>
              </div>
              <div className="budget-total">
                <span>Your planning total</span>
                <strong>{money(totals.total)}</strong>
              </div>
            </div>
            <p className="hint">
              This is arithmetic based on your inputs, not a treatment estimate
              or a booking. Accommodation assumes one unit for the selected
              nights.
            </p>
          </section>
          <section className="form-section">
            <h2>
              <ClipboardList size={20} /> A little preparation goes a long way
            </h2>
            <div className="checklist-progress">
              <span>
                {draft.completed.length} of {checklist.length} preparations
                complete
              </span>
              <progress
                aria-label="Travel preparation progress"
                value={draft.completed.length}
                max={checklist.length}
              />
            </div>
            {[...new Set(checklist.map((c) => c.phase))].map((phase) => (
              <div className="checklist-phase" key={phase}>
                <h3>{phase}</h3>
                {checklist
                  .filter((c) => c.phase === phase)
                  .map((c) => (
                    <label
                      className={
                        "task " + (draft.completed.includes(c.id) ? "done" : "")
                      }
                      key={c.id}
                    >
                      <input
                        type="checkbox"
                        checked={draft.completed.includes(c.id)}
                        onChange={() =>
                          change(
                            "completed",
                            draft.completed.includes(c.id)
                              ? draft.completed.filter((x) => x !== c.id)
                              : [...draft.completed, c.id],
                          )
                        }
                      />
                      <span>{c.label}</span>
                      {draft.completed.includes(c.id) && <Check size={15} />}
                    </label>
                  ))}
              </div>
            ))}
          </section>
          <ErrorMessage message={error} />
          <div className="planner-actions">
            <button
              className="button"
              disabled={busy || app.loading}
              type="submit"
            >
              <SaveIcon size={17} />
              {busy
                ? "Saving…"
                : app.user
                  ? "Save journey"
                  : "Sign in & save journey"}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() =>
                downloadJson(
                  {
                    ...draft,
                    budgetSummary: totals,
                    disclaimer:
                      "Travel planning only. Confirm all details directly with providers.",
                  },
                  "medicare-india-journey.json",
                )
              }
            >
              <Download size={17} />
              Export
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => window.print()}
              aria-label="Print journey"
            >
              <Printer size={19} />
            </button>
            {active && (
              <button
                type="button"
                className="icon-button danger"
                aria-label="Delete this journey"
                onClick={() => setDeleting(true)}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </form>
      </section>
      {blocker.state === "blocked" && (
        <Modal title="Leave unsaved changes?" onClose={() => blocker.reset()}>
          <p>
            Your current edits have not been saved. Save them first or discard
            them to continue.
          </p>
          <div className="inline-actions">
            <button className="button" onClick={() => blocker.proceed()}>
              Discard changes & leave
            </button>
            <button
              className="button secondary"
              onClick={() => blocker.reset()}
            >
              Keep editing
            </button>
          </div>
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete this journey?" onClose={() => setDeleting(false)}>
          <p>This removes “{active?.name}” from your account.</p>
          <div className="inline-actions">
            <button
              className="button danger-button"
              onClick={remove}
              disabled={busy}
            >
              Delete journey
            </button>
            <button
              className="button secondary"
              onClick={() => setDeleting(false)}
            >
              Keep journey
            </button>
          </div>
        </Modal>
      )}
      {switchTo && (
        <Modal title="Leave unsaved changes?" onClose={() => setSwitchTo(null)}>
          <p>
            Save your current journey first, or discard the changes to continue.
          </p>
          <div className="inline-actions">
            <button className="button" onClick={() => load(switchTo)}>
              Discard changes
            </button>
            <button
              className="button secondary"
              onClick={() => setSwitchTo(null)}
            >
              Keep editing
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function StethoscopeIcon() {
  return <Plus size={20} />;
}
