import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Activity,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  Globe2,
  House,
  MapPin,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  X,
  Scale,
  BookOpen,
  ClipboardList,
} from "lucide-react";
import {
  hospitals,
  doctors,
  treatments,
  stays,
  resources,
  cities,
  specialties,
  hospitalGroups,
  states,
  type Hospital,
} from "../shared/catalog";
import { Provider } from "./state";
import { useApp } from "./context";
import { Auth } from "./Auth";
import {
  Empty,
  Feature,
  Location,
  Modal,
  Picture,
  Save,
  SourceLink,
  Tags,
} from "./ui";
import { searchHospitals, directoryPage } from "../shared/hospital-search";
import { DestinationMap } from "./DestinationMap";
const Journey = lazy(() =>
  import("./Journey").then((module) => ({ default: module.Journey })),
);
const Account = lazy(() =>
  import("./Account").then((module) => ({ default: module.Account })),
);

const nav = [
  ["/hospitals", "Hospitals"],
  ["/doctors", "Doctors"],
  ["/treatments", "Treatments"],
  ["/stays", "Stays"],
  ["/resources", "Travel guide"],
] as const;
function Logo() {
  return (
    <Link to="/" className="brand" aria-label="MedicareIndia home">
      <span className="brand-mark">
        <Plus size={23} strokeWidth={3} />
      </span>
      <span>
        medicare<span className="brand-india">india</span>
        <small>CARE BEYOND BORDERS</small>
      </span>
    </Link>
  );
}
function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      pathname === "/"
        ? "MedicareIndia — Care beyond borders"
        : `${pathname.split("/")[1].replace(/^./, (s) => s.toUpperCase())} | MedicareIndia`;
  }, [pathname]);
  return null;
}
function Layout() {
  const app = useApp();
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
  }, [location.pathname]);
  return (
    <>
      <ScrollReset />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="announcement">
        <Globe2 size={14} />
        <span>One place to research care. A clearer path to India.</span>
        <Link to="/about">How it works</Link>
      </div>
      <header className="header">
        <div className="header-inner">
          <Logo />
          <nav
            className={menu ? "nav open" : "nav"}
            aria-label="Main navigation"
          >
            {nav.map(([path, label]) => (
              <NavLink to={path} key={path}>
                {label}
              </NavLink>
            ))}
            <div className="mobile-nav-extra">
              <Link to="/saved">My shortlist</Link>
              {app.user ? (
                <Link to="/account">My account</Link>
              ) : (
                <button
                  className="text-button"
                  onClick={() => {
                    setMenu(false);
                    app.setAuthOpen(true);
                  }}
                >
                  Sign in / create account
                </button>
              )}
              <Link to="/privacy">Privacy & your data</Link>
            </div>
          </nav>
          <div className="header-actions">
            <Link
              className="icon-button shortlist-link"
              to="/saved"
              aria-label="Your shortlist"
            >
              <Bookmark size={19} />
              {app.favorites.length > 0 && <span>{app.favorites.length}</span>}
            </Link>
            {app.user ? (
              <Link className="account-link" to="/account">
                {app.user.name.split(" ")[0]}
              </Link>
            ) : (
              <button
                className="text-button signin"
                onClick={() => app.setAuthOpen(true)}
              >
                Sign in
              </button>
            )}
            <Link className="button small" to="/journey">
              Plan my visit
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Suspense
          fallback={
            <section className="section" role="status">
              Loading your page…
            </section>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/hospitals" element={<Directory kind="hospitals" />} />
            <Route path="/doctors" element={<Directory kind="doctors" />} />
            <Route
              path="/treatments"
              element={<Directory kind="treatments" />}
            />
            <Route path="/stays" element={<Directory kind="stays" />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/hospitals/:id" element={<Detail kind="hospital" />} />
            <Route path="/doctors/:id" element={<Detail kind="doctor" />} />
            <Route
              path="/treatments/:id"
              element={<Detail kind="treatment" />}
            />
            <Route path="/resources/:id" element={<ResourceDetail />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/account" element={<Account />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer>
        <div className="footer-top">
          <div>
            <Logo />
            <p>
              Make informed choices.
              <br />
              Feel more prepared for the journey.
            </p>
          </div>
          <div>
            <h3>Explore care</h3>
            {nav.slice(0, 4).map(([p, l]) => (
              <Link to={p} key={p}>
                {l}
              </Link>
            ))}
          </div>
          <div>
            <h3>Your visit</h3>
            <Link to="/journey">Journey planner</Link>
            <Link to="/saved">Your shortlist</Link>
            <Link to="/resources">Travel guide</Link>
          </div>
          <div>
            <h3>Good to know</h3>
            <Link to="/about">About this platform</Link>
            <Link to="/privacy">Privacy & your data</Link>
            <p>
              Independent information.
              <br />
              Direct provider connections.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MedicareIndia</span>
          <p>
            Research and travel planning only. Clinical decisions, quotes and
            bookings are confirmed directly with providers.
          </p>
        </div>
      </footer>
      {app.authOpen && <Auth />}
      {app.notice && (
        <div className="toast" role="status">
          {app.notice}
          <button
            className="icon-button"
            onClick={() => app.setNotice("")}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {app.compare.length > 0 && (
        <div className="compare-tray">
          <span>
            <Scale size={19} /> {app.compare.length} hospitals selected
          </span>
          <button
            className="button small"
            onClick={() => app.setCompareOpen(true)}
          >
            Compare hospitals
          </button>
          <button
            className="icon-button"
            aria-label="Clear comparison"
            onClick={() => app.compare.forEach(app.toggleCompare)}
          >
            <X size={18} />
          </button>
        </div>
      )}
      {app.compareOpen && <Comparison />}
    </>
  );
}
function Home() {
  const navigate = useNavigate();
  const [city, setCity] = useState(""),
    [specialty, setSpecialty] = useState("");
  function search(e: FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (city) q.set("city", city);
    if (specialty) q.set("specialty", specialty);
    navigate("/hospitals?" + q);
  }
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="mini-line" />
            YOUR CARE. YOUR CHOICE.
          </div>
          <h1>
            A world of care.
            <br />A little closer
            <br />
            <em>to home.</em>
          </h1>
          <p>
            Find hospitals, meet specialists and plan the details of your
            medical visit to India. All in one place, at your own pace.
          </p>
          <div className="hero-trust">
            <ShieldCheck size={19} />
            <span>
              Official sources. Independent research. No hidden promises.
            </span>
          </div>
        </div>
        <DestinationMap />
      </section>
      <section className="search-section">
        <form className="care-search" onSubmit={search}>
          <div>
            <label htmlFor="hero-specialty">
              <Stethoscope size={17} /> What care are you looking for?
            </label>
            <div className="select-wrap">
              <select
                id="hero-specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                <option value="">Explore all specialties</option>
                {specialties.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
          </div>
          <div>
            <label htmlFor="hero-city">
              <MapPin size={17} /> Where would you like to go?
            </label>
            <div className="select-wrap">
              <select
                id="hero-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">Anywhere in India</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
          </div>
          <button className="button" type="submit">
            <Search size={18} /> Find care
          </button>
        </form>
        <div className="popular">
          <span>Start with:</span>
          {["Cardiology", "Orthopaedics", "Oncology"]
            .filter((s) => specialties.includes(s))
            .map((s) => (
              <Link key={s} to={"/hospitals?specialty=" + s}>
                {s}
              </Link>
            ))}
          <Link to="/treatments">Explore treatments</Link>
        </div>
      </section>
      <section className="path-section section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A LITTLE LESS OVERWHELMING</div>
            <h2>
              The whole journey.
              <br />
              <em>Not just the treatment.</em>
            </h2>
          </div>
          <p>
            Good decisions start with the right information.
            <br />
            Explore, compare and make a plan that feels right for you.
          </p>
        </div>
        <div className="path-grid">
          {[
            {
              icon: Building2,
              title: "Find your care team",
              text: "Explore hospitals and specialists, with a source behind every profile.",
              to: "/hospitals",
              label: "Explore hospitals",
            },
            {
              icon: House,
              title: "Feel settled, sooner",
              text: "Find places to stay in your destination, and check the details with the property.",
              to: "/stays",
              label: "Find a place to stay",
            },
            {
              icon: ClipboardList,
              title: "Bring it all together",
              text: "Keep your selections, travel checklist and budget in a private journey plan.",
              to: "/journey",
              label: "Build your journey",
            },
          ].map(({ icon: Icon, ...p }) => (
            <Link className="path-card" to={p.to} key={p.title}>
              <span className="path-icon">
                <Icon size={25} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <span className="card-link">
                {p.label}
                <Plus size={18} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section hospital-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A PLACE TO BEGIN</div>
            <h2>Explore your care options.</h2>
          </div>
          <Link className="button secondary" to="/hospitals">
            View all hospitals
          </Link>
        </div>
        <div className="cards three">
          {hospitals.slice(0, 3).map((h) => (
            <HospitalCard h={h} key={h.id} />
          ))}
        </div>
        <div className="editorial-note">
          <ShieldCheck size={20} />
          <p>
            Information you can trace. Each listing links to its official source
            and the date it was checked. Listing order does not imply a ranking
            or a partnership.
          </p>
        </div>
      </section>
      <section className="guide-banner">
        <div>
          <div className="eyebrow">BEFORE YOU BOOK THAT FLIGHT</div>
          <h2>
            A few questions now.
            <br />
            <em>A smoother arrival later.</em>
          </h2>
          <p>
            Visa documents, hospital quotes, arrival arrangements and follow-up
            care. Get familiar with the steps before you travel.
          </p>
          <Link className="button light" to="/resources">
            Read the travel guide
          </Link>
        </div>
        <div className="banner-checks">
          {[
            "Get a written hospital estimate",
            "Check the current visa requirements",
            "Plan accommodation and arrival",
            "Arrange follow-up before returning home",
          ].map((t) => (
            <div key={t}>
              <Check size={18} />
              {t}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
export function HospitalCard({ h }: { h: Hospital }) {
  const app = useApp();
  return (
    <article className="card hospital-card">
      <div className="card-image">
        <Link to={"/hospitals/" + h.id}>
          <Picture src={h.image} name={h.name} />
        </Link>
        <Save kind="hospital" id={h.id} />
        <span className="image-label">HOSPITAL</span>
      </div>
      <div className="card-body">
        <Location city={h.city} area={h.area} />
        <p className="hospital-network">
          {h.hospitalGroup} · {h.state}
        </p>
        <h3>
          <Link to={"/hospitals/" + h.id}>{h.name}</Link>
        </h3>
        {h.specialties.length ? (
          <Tags items={h.specialties.slice(0, 3)} />
        ) : (
          <p className="hint">Department details: confirm with the hospital.</p>
        )}
        <p>{h.summary}</p>
        <SourceLink source={h.source} />
        <div className="card-actions">
          <Link className="text-button" to={"/hospitals/" + h.id}>
            Explore hospital
          </Link>
          <label className="compare-check">
            <input
              type="checkbox"
              checked={app.compare.includes(h.id)}
              onChange={() => app.toggleCompare(h.id)}
            />
            Compare
          </label>
        </div>
      </div>
    </article>
  );
}
function Directory({
  kind,
}: {
  kind: "hospitals" | "doctors" | "treatments" | "stays";
}) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "",
    city = params.get("city") || "",
    specialty = params.get("specialty") || "",
    sort = params.get("sort") || "default",
    group = params.get("group") || "",
    state = params.get("state") || "";
  const update = (key: string, value: string) => {
    const p = new URLSearchParams(params);
    p.delete("page");
    if (value) p.set(key, value);
    else p.delete(key);
    setParams(p, { replace: true });
  };
  const configs = {
    hospitals: {
      eyebrow: "FIND YOUR PLACE OF CARE",
      title: "A considered choice starts here.",
      text: "Explore hospital profiles, compare care areas and reach official patient information.",
    },
    doctors: {
      eyebrow: "MEET YOUR CARE TEAM",
      title: "Find a specialist for your next step.",
      text: "Research clinicians through their official hospital profiles. Confirm suitability and availability directly.",
    },
    treatments: {
      eyebrow: "UNDERSTAND YOUR OPTIONS",
      title: "Better questions. Clearer decisions.",
      text: "Explore care areas and prepare for a conversation with your treating specialist.",
    },
    stays: {
      eyebrow: "MAKE ROOM FOR RECOVERY",
      title: "Find your home away from home.",
      text: "Explore official hotel and serviced apartment listings in your destination. Confirm accessibility, rates and dates directly.",
    },
  };
  const config = configs[kind];
  const all =
    kind === "hospitals"
      ? hospitals
      : kind === "doctors"
        ? doctors
        : kind === "treatments"
          ? treatments
          : stays;
  const filtered =
    kind === "hospitals"
      ? searchHospitals(hospitals, {
          query,
          city,
          specialty,
          group,
          state,
          sort,
        })
      : all
          .filter((item) => {
            const h =
              "hospitalId" in item
                ? hospitals.find((h) => h.id === item.hospitalId)
                : undefined;
            const itemCity = "city" in item ? item.city : h?.city;
            const specs =
              "specialties" in item
                ? item.specialties
                : "specialty" in item
                  ? [item.specialty]
                  : [];
            return (
              (!query ||
                [
                  item.name,
                  "summary" in item ? item.summary : "",
                  "title" in item ? item.title : "",
                  h?.name || "",
                  itemCity || "",
                  ...specs,
                ]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase())) &&
              (!city || itemCity === city) &&
              (!specialty || specs.includes(specialty))
            );
          })
          .sort((a, b) => (sort === "az" ? a.name.localeCompare(b.name) : 0));
  const pagination = directoryPage(filtered.length, params.get("page"));
  const visibleHospitals = filtered.slice(pagination.start, pagination.end);
  function goToPage(page: number) {
    const next = new URLSearchParams(params);
    if (page === 1) next.delete("page");
    else next.set("page", String(page));
    setParams(next);
    document.querySelector(".directory")?.scrollIntoView({ block: "start" });
  }
  const availableCities =
    kind === "hospitals"
      ? cities
      : kind === "doctors"
        ? [
            ...new Set(
              doctors.map(
                (d) => hospitals.find((h) => h.id === d.hospitalId)?.city || "",
              ),
            ),
          ]
            .filter(Boolean)
            .sort()
        : [...new Set(stays.map((s) => s.city))].sort();
  return (
    <>
      <section className="page-intro">
        <div className="eyebrow">{config.eyebrow}</div>
        <h1>{config.title}</h1>
        <p>{config.text}</p>
        {kind === "hospitals" && (
          <p className="catalogue-coverage">
            {hospitals.length} hospitals · {cities.length} destinations ·{" "}
            {hospitalGroups.length} hospital groups
          </p>
        )}
      </section>
      <section className="section directory">
        <div
          className={
            "directory-toolbar " +
            (kind === "hospitals" ? "hospital-toolbar" : "")
          }
        >
          <div className="input-icon">
            <Search size={18} />
            <input
              aria-label={"Search " + kind}
              type="search"
              placeholder={"Search " + kind + "…"}
              value={query}
              onChange={(e) => update("q", e.target.value)}
            />
          </div>
          {kind !== "treatments" && (
            <div className="select-wrap">
              <select
                aria-label="Filter by destination"
                value={city}
                onChange={(e) => update("city", e.target.value)}
              >
                <option value="">All destinations</option>
                {availableCities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
          )}
          {kind !== "stays" && (
            <div className="select-wrap">
              <select
                aria-label="Filter by specialty"
                value={specialty}
                onChange={(e) => update("specialty", e.target.value)}
              >
                <option value="">All specialties</option>
                {specialties.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
          )}
          {kind === "hospitals" && (
            <>
              <div className="select-wrap">
                <select
                  aria-label="Filter by hospital group"
                  value={group}
                  onChange={(e) => update("group", e.target.value)}
                >
                  <option value="">All hospital groups</option>
                  {hospitalGroups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
              <div className="select-wrap">
                <select
                  aria-label="Filter by state"
                  value={state}
                  onChange={(e) => update("state", e.target.value)}
                >
                  <option value="">All states & territories</option>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </>
          )}
          <div className="select-wrap">
            <SlidersHorizontal size={16} />
            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="default">Directory order</option>
              <option value="az">Name: A to Z</option>
            </select>
            <ChevronDown size={16} />
          </div>
        </div>
        <div className="results-heading">
          <span aria-live="polite">
            {filtered.length}{" "}
            {kind === "stays"
              ? filtered.length === 1
                ? "place to stay"
                : "places to stay"
              : filtered.length === 1
                ? kind.slice(0, -1)
                : kind}{" "}
            found
          </span>
          {params.size > 0 && (
            <button className="text-button" onClick={() => setParams({})}>
              Clear filters
            </button>
          )}
          <span className="muted">Sources checked December 2026</span>
        </div>
        {filtered.length === 0 ? (
          <Empty title="No matches just yet">
            Try another destination or specialty, or clear your filters to
            explore the full directory.
          </Empty>
        ) : (
          <div className="cards three">
            {kind === "hospitals"
              ? visibleHospitals.map((item) => (
                  <HospitalCard key={item.id} h={item as Hospital} />
                ))
              : kind === "doctors"
                ? doctors
                    .filter((d) => filtered.some((x) => x.id === d.id))
                    .sort((a, b) =>
                      sort === "az" ? a.name.localeCompare(b.name) : 0,
                    )
                    .map((d) => (
                      <article className="card doctor-card" key={d.id}>
                        <div className="doctor-top">
                          <span className="doctor-avatar">
                            <Stethoscope size={30} />
                          </span>
                          <Save kind="doctor" id={d.id} />
                        </div>
                        <Tags items={[d.specialty]} />
                        <h3>
                          <Link to={"/doctors/" + d.id}>{d.name}</Link>
                        </h3>
                        <p className="doctor-title">{d.title}</p>
                        <p>
                          {hospitals.find((h) => h.id === d.hospitalId)?.name}
                        </p>
                        <Location
                          city={
                            hospitals.find((h) => h.id === d.hospitalId)
                              ?.city || ""
                          }
                        />
                        <SourceLink source={d.source} />
                        <Link
                          className="button secondary"
                          to={"/doctors/" + d.id}
                        >
                          View specialist
                        </Link>
                      </article>
                    ))
                : kind === "treatments"
                  ? treatments
                      .filter((t) => filtered.some((x) => x.id === t.id))
                      .sort((a, b) =>
                        sort === "az" ? a.name.localeCompare(b.name) : 0,
                      )
                      .map((t) => (
                        <article className="card treatment-card" key={t.id}>
                          <div className="doctor-top">
                            <span className="path-icon">
                              <Activity size={27} />
                            </span>
                            <Save kind="treatment" id={t.id} />
                          </div>
                          <div className="eyebrow">{t.specialty}</div>
                          <h3>
                            <Link to={"/treatments/" + t.id}>{t.name}</Link>
                          </h3>
                          <p>{t.summary}</p>
                          <SourceLink source={t.source} />
                          <Link
                            className="text-button"
                            to={"/treatments/" + t.id}
                          >
                            Prepare for your consultation
                          </Link>
                        </article>
                      ))
                  : stays
                      .filter((s) => filtered.some((x) => x.id === s.id))
                      .sort((a, b) =>
                        sort === "az" ? a.name.localeCompare(b.name) : 0,
                      )
                      .map((s) => (
                        <article className="card" key={s.id}>
                          <div className="card-image">
                            <Picture src={s.image} name={s.name} />
                            <Save kind="stay" id={s.id} />
                            <span className="image-label">{s.type}</span>
                          </div>
                          <div className="card-body">
                            <Location city={s.city} area={s.area} />
                            <h3>{s.name}</h3>
                            <p>{s.summary}</p>
                            <Tags items={s.amenities} />
                            <SourceLink source={s.source} />
                            <p className="hint">
                              Ask the property about step-free access, transport
                              to your hospital and cancellation terms.
                            </p>
                            <div className="card-actions">
                              <a
                                className="text-button"
                                href={s.source.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Check rates with property
                              </a>
                              <Link
                                className="text-button"
                                to={"/journey?stay=" + s.id}
                              >
                                Add to plan
                              </Link>
                            </div>
                          </div>
                        </article>
                      ))}
          </div>
        )}
        {kind === "hospitals" && filtered.length > 0 && (
          <nav className="pagination" aria-label="Hospital result pages">
            <span>
              Showing {pagination.start + 1}–{pagination.end} of{" "}
              {filtered.length} hospitals
            </span>
            <div>
              <button
                className="button secondary small"
                disabled={pagination.page === 1}
                onClick={() => goToPage(pagination.page - 1)}
              >
                Previous
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    className={
                      "page-button " +
                      (pagination.page === page ? "current" : "")
                    }
                    key={page}
                    onClick={() => goToPage(page)}
                    aria-label={"Page " + page}
                    aria-current={pagination.page === page ? "page" : undefined}
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                className="button secondary small"
                disabled={pagination.page === pagination.pages}
                onClick={() => goToPage(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          </nav>
        )}
        <p className="directory-disclosure">
          {kind === "treatments"
            ? "These are research guides, not personalized treatment plans. Your clinician determines suitability, treatment and recovery timelines."
            : kind === "stays"
              ? "Listings are accommodation leads, not clinically approved recovery facilities. No live rates, room availability or hospital travel times are implied."
              : "This is an independent directory, not a ranking. Confirm current services, credentials and appointments with the provider."}
        </p>
      </section>
    </>
  );
}
function Detail({ kind }: { kind: "hospital" | "doctor" | "treatment" }) {
  const { id } = useParams();
  const item =
    kind === "hospital"
      ? hospitals.find((i) => i.id === id)
      : kind === "doctor"
        ? doctors.find((i) => i.id === id)
        : treatments.find((i) => i.id === id);
  if (!item) return <NotFound />;
  const hospital =
    kind === "hospital"
      ? (item as Hospital)
      : "hospitalId" in item
        ? hospitals.find((h) => h.id === item.hospitalId)
        : undefined;
  const related = hospital
    ? doctors.filter((d) => d.hospitalId === hospital.id)
    : [];
  return (
    <section className="section detail">
      <Link className="breadcrumb" to={"/" + kind + "s"}>
        Explore{" "}
        {kind === "hospital"
          ? "hospitals"
          : kind === "doctor"
            ? "doctors"
            : "treatments"}
      </Link>
      <div className="detail-layout">
        <div>
          <div className="eyebrow">
            {kind === "hospital"
              ? "HOSPITAL PROFILE"
              : kind === "doctor"
                ? "SPECIALIST PROFILE"
                : "TREATMENT RESEARCH"}
          </div>
          <h1>{item.name}</h1>
          {hospital && (
            <p className="hospital-network">
              {hospital.hospitalGroup} · {hospital.state}
            </p>
          )}
          {hospital && <Location city={hospital.city} area={hospital.area} />}
          <div className="detail-description">
            {"summary" in item ? (
              <p>{item.summary}</p>
            ) : "title" in item ? (
              <p>{item.title}</p>
            ) : null}
          </div>
          {"specialties" in item && <Tags items={item.specialties} />}
          <SourceLink source={item.source} full />
          {hospital?.verificationBasis === "official-network" && (
            <p className="hint">
              Listed in the provider’s official network directory. Confirm the
              specific campus, department and services directly.
            </p>
          )}
          {kind === "hospital" && (
            <>
              <h2>
                {(item as Hospital).services.length
                  ? "Services to explore"
                  : "Ask the hospital directly"}
              </h2>
              <div className="services-list">
                {(item as Hospital).services.map((s) => (
                  <Feature key={s}>{s}</Feature>
                ))}
              </div>
              <p className="hint">
                Ask the international patient team which services are available
                for your case and whether any fees apply.
              </p>
              {related.length > 0 && (
                <>
                  <h2>Specialists in this directory</h2>
                  {related.map((d) => (
                    <Link
                      className="related-row"
                      to={"/doctors/" + d.id}
                      key={d.id}
                    >
                      <Stethoscope />
                      <div>
                        <strong>{d.name}</strong>
                        <span>{d.specialty}</span>
                      </div>
                      <Plus size={18} />
                    </Link>
                  ))}
                </>
              )}
              {hospital && (
                <>
                  <h2>Accommodation in {hospital.city}</h2>
                  <p>
                    Find places in the same city, then verify travel time and
                    accessibility.
                  </p>
                  <Link
                    className="button secondary"
                    to={"/stays?city=" + hospital.city}
                  >
                    Explore accommodation
                  </Link>
                </>
              )}
            </>
          )}
          {kind === "doctor" && hospital && (
            <>
              <h2>Your hospital connection</h2>
              <Link className="related-row" to={"/hospitals/" + hospital.id}>
                <Building2 />
                <div>
                  <strong>{hospital.name}</strong>
                  <span>{hospital.city}</span>
                </div>
                <Plus size={18} />
              </Link>
              <h2>Before scheduling a consultation</h2>
              <ul className="question-list">
                <li>
                  Confirm that this clinician treats your condition and is
                  accepting appointments.
                </li>
                <li>
                  Ask what reports to send through the hospital’s secure
                  channel.
                </li>
                <li>
                  Confirm consultation fees, language support and follow-up
                  arrangements.
                </li>
              </ul>
            </>
          )}
          {"questions" in item && (
            <>
              <h2>Questions to take to your specialist</h2>
              <ul className="question-list">
                {item.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <h2>Explore care teams</h2>
              <Link
                className="button secondary"
                to={"/hospitals?specialty=" + item.specialty}
              >
                Find hospitals for {item.specialty}
              </Link>
            </>
          )}
        </div>
        <aside className="detail-aside">
          {kind === "hospital" && (
            <Picture src={(item as Hospital).image} name={item.name} />
          )}
          <div className="aside-body">
            <span className="path-icon">
              <ClipboardList size={25} />
            </span>
            <h3>Make this part of your journey.</h3>
            <p>
              Keep your care choices and travel details together in one place.
            </p>
            <Link className="button" to={"/journey?" + kind + "=" + item.id}>
              Add to my journey
            </Link>
            <div className="aside-save">
              <Save kind={kind} id={item.id} />
              <span>Keep in your shortlist</span>
            </div>
            <a
              className="button secondary"
              href={
                kind === "hospital"
                  ? (item as Hospital).internationalUrl
                  : item.source.url
              }
              target="_blank"
              rel="noreferrer"
            >
              {kind === "hospital"
                ? "Contact the hospital"
                : kind === "doctor"
                  ? "Official doctor profile"
                  : "Read provider guidance"}
            </a>
            <p className="hint">
              You’ll continue on the provider’s website. MedicareIndia does not
              book appointments or collect treatment payments.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
function Comparison() {
  const app = useApp();
  const selected = hospitals.filter((h) => app.compare.includes(h.id));
  return (
    <Modal
      title="A clearer side-by-side view"
      onClose={() => app.setCompareOpen(false)}
      wide
    >
      <p className="muted">
        Compare the details that matter to your visit. Ask each hospital for a
        personalized written quote.
      </p>
      <div className="comparison">
        {selected.map((h) => (
          <article key={h.id}>
            <Location city={h.city} />
            <h3>{h.name}</h3>
            <h4>Care areas</h4>
            <Tags items={h.specialties} />
            <h4>Services listed</h4>
            {h.services.map((s) => (
              <Feature key={s}>{s}</Feature>
            ))}
            <h4>Costs & availability</h4>
            <p>Confirm directly after the hospital reviews your case.</p>
            <SourceLink source={h.source} />
            <Link
              className="button secondary"
              to={"/hospitals/" + h.id}
              onClick={() => app.setCompareOpen(false)}
            >
              Explore hospital
            </Link>
            <button
              className="text-button"
              onClick={() => app.toggleCompare(h.id)}
            >
              Remove from comparison
            </button>
          </article>
        ))}
      </div>
      {selected.length === 0 && (
        <Empty title="Choose hospitals to compare">
          Select up to three hospitals from the directory.
        </Empty>
      )}
    </Modal>
  );
}
function Resources() {
  return (
    <>
      <section className="page-intro">
        <div className="eyebrow">TRAVEL WITH A LITTLE MORE CLARITY</div>
        <h1>Prepare for the journey ahead.</h1>
        <p>
          Start with official guidance, ask the right questions and keep track
          of what needs to happen next.
        </p>
      </section>
      <section className="section">
        <div className="cards two">
          {resources.map((r) => (
            <article className="card resource-card" key={r.id}>
              <BookOpen size={27} />
              <div className="eyebrow">{r.category}</div>
              <h2>
                <Link to={"/resources/" + r.id}>{r.title}</Link>
              </h2>
              <p>{r.summary}</p>
              <SourceLink source={r.source} />
              <Link className="text-button" to={"/resources/" + r.id}>
                Read the guide
              </Link>
            </article>
          ))}
        </div>
        <div className="editorial-note">
          <ShieldCheck />
          <p>
            Entry rules depend on nationality and can change. Check the live
            government portal and your Indian mission before paying for travel.
          </p>
        </div>
      </section>
    </>
  );
}
function ResourceDetail() {
  const { id } = useParams();
  const r = resources.find((x) => x.id === id);
  if (!r) return <NotFound />;
  return (
    <section className="section prose">
      <Link to="/resources" className="breadcrumb">
        Travel guide
      </Link>
      <div className="eyebrow">{r.category}</div>
      <h1>{r.title}</h1>
      <p className="lead">{r.summary}</p>
      <ul className="question-list">
        {r.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <SourceLink source={r.source} full />
      <a
        className="button"
        href={r.source.url}
        target="_blank"
        rel="noreferrer"
      >
        Check the official guidance
      </a>
      <Link className="button secondary" to="/journey">
        Open your travel checklist
      </Link>
    </section>
  );
}
function Saved() {
  const app = useApp();
  return (
    <>
      <section className="page-intro">
        <div className="eyebrow">YOUR OWN STARTING POINT</div>
        <h1>A shortlist, made by you.</h1>
        <p>
          Keep the hospitals, specialists, treatments and stays you want to come
          back to.
        </p>
      </section>
      <section className="section">
        {app.loading ? (
          <p role="status">Loading your shortlist…</p>
        ) : !app.user ? (
          <Empty title="Keep your research together">
            <button className="button" onClick={() => app.setAuthOpen(true)}>
              Sign in to save listings
            </button>
          </Empty>
        ) : app.favorites.length === 0 ? (
          <Empty title="Your shortlist is ready for its first find">
            <Link className="button" to="/hospitals">
              Explore hospitals
            </Link>
          </Empty>
        ) : (
          <div className="saved-list">
            {app.favorites.map((f) => {
              const item = (
                f.kind === "hospital"
                  ? hospitals
                  : f.kind === "doctor"
                    ? doctors
                    : f.kind === "treatment"
                      ? treatments
                      : stays
              ).find((i) => i.id === f.id);
              if (!item) return null;
              return (
                <article key={f.kind + f.id}>
                  <span className="path-icon">
                    {f.kind === "hospital" ? (
                      <Building2 />
                    ) : f.kind === "doctor" ? (
                      <Stethoscope />
                    ) : f.kind === "stay" ? (
                      <House />
                    ) : (
                      <Activity />
                    )}
                  </span>
                  <div>
                    <span className="eyebrow">{f.kind}</span>
                    <h3>
                      {f.kind === "stay" ? (
                        <a
                          href={item.source.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <Link to={"/" + f.kind + "s/" + item.id}>
                          {item.name}
                        </Link>
                      )}
                    </h3>
                    <SourceLink source={item.source} />
                  </div>
                  <Link
                    className="button secondary small"
                    to={"/journey?" + f.kind + "=" + item.id}
                  >
                    Add to plan
                  </Link>
                  <Save kind={f.kind} id={f.id} />
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
function About() {
  return (
    <section className="section prose">
      <div className="eyebrow">CARE BEYOND BORDERS</div>
      <h1>
        More clarity.
        <br />
        More considered choices.
      </h1>
      <p className="lead">
        MedicareIndia is an independent research and travel planning application
        for people considering medical care in India.
      </p>
      <h2>From research to a practical plan</h2>
      <p>
        Explore hospitals and named clinicians, learn what to ask about
        treatment, find accommodation leads and build your own travel checklist
        and budget. An account lets you save your research and revisit your
        plans.
      </p>
      <h2>Sources, not superlatives</h2>
      <p>
        Listings are curated from official hospital and property websites. Each
        record includes the source and date checked. We do not sell placement,
        rank clinical quality, claim provider partnerships or publish invented
        ratings.
      </p>
      <h2>The right team makes the clinical decisions</h2>
      <p>
        Your treating clinician determines whether travel or a procedure is
        appropriate. Hospitals and properties confirm their own fees, bookings,
        suitability and availability. Use their official channels for medical
        records, appointment requests and payments.
      </p>
      <Link className="button" to="/hospitals">
        Start exploring
      </Link>
    </section>
  );
}
function Privacy() {
  return (
    <section className="section prose">
      <div className="eyebrow">YOUR INFORMATION</div>
      <h1>A private space for your plans.</h1>
      <p className="lead">
        You can explore the directory without an account. Creating an account
        stores your name, email, password hash, shortlist and saved travel plans
        on the application server.
      </p>
      <h2>What belongs in your plan</h2>
      <p>
        Store destination choices, dates, travel budgets and preparation tasks.
        Please keep passports, medical reports, diagnoses and payment details
        with the hospital or the appropriate provider. This application does not
        offer medical record storage.
      </p>
      <h2>Account access</h2>
      <p>
        A session cookie keeps you signed in for up to seven days. It is not
        available to page scripts. Sign out on shared devices. Passwords are
        salted and hashed. No advertising or analytics trackers are included.
      </p>
      <h2>Your controls</h2>
      <p>
        Export your account data or delete your account and associated plans and
        shortlist from the account page. Deletion removes the application’s
        active records. Deployment backups, if enabled by the operator, must be
        managed under their retention policy.
      </p>
      <h2>External websites</h2>
      <p>
        Following a source or provider link takes you to another service with
        its own privacy policy. If a listing displays a provider image, loading
        it makes a request to that image host.
      </p>
      <Link className="button secondary" to="/account">
        Manage my data
      </Link>
    </section>
  );
}
function NotFound() {
  return (
    <section className="section not-found">
      <span className="eyebrow">404 · A SMALL DETOUR</span>
      <h1>
        Let’s get you
        <br />
        <em>back on track.</em>
      </h1>
      <p>We couldn’t find that page. Your next step is still here.</p>
      <Link className="button" to="/">
        Back to home
      </Link>
    </section>
  );
}
export default function App() {
  return (
    <Provider>
      <Layout />
    </Provider>
  );
}
