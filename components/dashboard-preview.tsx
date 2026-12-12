"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Aperture,
  ArrowUpRight,
  ArrowLeft,
  Bell,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  ImagePlus,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from "lucide-react";
import {
  StudioProfileEditor,
  initialStudioProfile,
} from "@/components/studio-profile-editor";
import { FotoWordmark } from "@/components/foto-wordmark";

const photos = [
  "fotomatic0.jpg",
  "fotomatic1.jpg",
  "fotomatic2.jpg",
  "photographer1.jpeg",
];
const sessions = [
  {
    name: "Maya & Daniel",
    type: "Wedding",
    date: "18",
    month: "DEC",
    time: "10:00 AM · Accra",
    price: "$1,200",
    status: "Confirmed",
    photo: 1,
  },
  {
    name: "Ama Mensah",
    type: "Portrait",
    date: "21",
    month: "DEC",
    time: "2:00 PM · Studio",
    price: "$300",
    status: "Awaiting payment",
    photo: 0,
  },
  {
    name: "The Sunday Edit",
    type: "Editorial",
    date: "23",
    month: "DEC",
    time: "9:00 AM · Osu",
    price: "$650",
    status: "Confirmed",
    photo: 3,
  },
];
const studioNav = [
  ["Overview", LayoutDashboard],
  ["Bookings", CalendarDays],
  ["Messages", MessageCircle],
  ["Availability", Clock],
  ["Portfolio", Camera],
  ["Earnings", CreditCard],
  ["Reviews", Star],
  ["Activity", Bell],
] as const;
const adminNav = [
  ["Overview", LayoutDashboard],
  ["Bookings", CalendarDays],
  ["Applications", ImagePlus],
  ["Photographers", Camera],
  ["Users", Users],
  ["Messages", MessageCircle],
  ["Activity", Bell],
  ["Settings", Settings],
] as const;

function DemoImage({
  index,
  alt = "Sample portfolio photography",
  className = "",
}: {
  index: number;
  alt?: string;
  className?: string;
}) {
  // Existing local marketing images; this preview never loads private account media.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/fotomaticImages/${photos[index % photos.length]}`}
      alt={alt}
      className={className}
    />
  );
}

export function DashboardPreview({ role }: { role: "photographer" | "admin" }) {
  const admin = role === "admin";
  const [section, setSection] = useState("Overview");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [available, setAvailable] = useState(true);
  const [days, setDays] = useState<number[]>([18, 21, 23]);
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [studioProfile, setStudioProfile] = useState(initialStudioProfile);
  const [profileName, setProfileName] = useState("Alex Morgan");
  const [period, setPeriod] = useState("This month");
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const nav = admin ? adminNav : studioNav;
  const go = (next: string) => {
    setSection(next);
    setQuery("");
    setNotice("");
    setSelectedSession(null);
  };
  const matchingSessions = sessions.filter((s) =>
    `${s.name} ${s.type}`.toLowerCase().includes(query.toLowerCase()),
  );
  const metricItems = admin
    ? ([
        ["Bookings", "48", "+12 this month", CalendarDays, "Bookings"],
        ["Revenue", "$18,450", "+18.6% this month", CreditCard, "Bookings"],
        ["Photographers", "24", "4 awaiting review", Camera, "Photographers"],
        ["New members", "86", "+24 this month", Users, "Users"],
      ] as const)
    : ([
        ["New requests", "3", "Ready for your reply", Mail, "Bookings"],
        ["Upcoming", "5", "Your next sessions", CalendarDays, "Bookings"],
        ["Earnings", "$2,450", "+18.6% this month", CreditCard, "Earnings"],
        ["Your rating", "4.9", "From 28 reviews", Star, "Reviews"],
      ] as const);

  const bookingList = (
    <div className="dp-bookings">
      {matchingSessions.length ? (
        matchingSessions.map((s) => (
          <button
            key={s.name}
            className="dp-booking"
            onClick={() => {
              setSelectedSession(s.name);
              setSection("Bookings");
            }}
          >
            <span className="dp-date">
              <small>{s.month}</small>
              <strong>{s.date}</strong>
            </span>
            <span className="dp-booking-name">
              <strong>{s.name}</strong>
              <small>
                {s.type} · {s.time}
              </small>
            </span>
            <span
              className={`dp-status ${s.status === "Confirmed" ? "is-confirmed" : ""}`}
            >
              {s.status}
            </span>
            <ChevronRight size={15} />
          </button>
        ))
      ) : (
        <p className="dp-empty">No sessions found.</p>
      )}
    </div>
  );
  const earnings = (
    <>
      <div className="dp-panel-head">
        <h2>{admin ? "Revenue" : "Earnings"}</h2>
        <select
          aria-label="Earnings period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option>This month</option>
          <option>Last month</option>
        </select>
      </div>
      <div className="dp-chart-total">
        {period === "This month"
          ? admin
            ? "$18,450"
            : "$2,450"
          : admin
            ? "$15,560"
            : "$2,065"}
        <span>↗ 18.6%</span>
      </div>
      <div
        className="dp-bars"
        role="img"
        aria-label={`Sample earnings chart for ${period}`}
      >
        {(period === "This month"
          ? [26, 40, 34, 58, 46, 72, 61, 90, 77, 96, 70, 85]
          : [22, 30, 45, 32, 50, 62, 48, 70, 58, 76, 62, 71]
        ).map((height, i) => (
          <div key={i} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="dp-chart-axis">
        <span>01 Dec</span>
        <span>15 Dec</span>
        <span>31 Dec</span>
      </div>
    </>
  );
  const activity = (
    <div className="dp-activity">
      {[
        ["Booking confirmed", "Maya & Daniel · Wedding", "12 min"],
        ["New message", "Ama sent you a message", "1 hr"],
        ["Payment received", "$650 · Editorial session", "3 hrs"],
      ].map(([title, detail, time], i) => (
        <button
          key={title}
          onClick={() => go(i === 1 ? "Messages" : "Bookings")}
        >
          <span className="dp-activity-dot" />
          <span>
            <strong>{title}</strong>
            <small>{detail}</small>
          </span>
          <time>{time}</time>
        </button>
      ))}
    </div>
  );

  return (
    <div className={`dp-app ${admin ? "" : "sp-app"}`}>
      {admin && (
        <aside className="dp-sidebar">
          <Link href="/photographers" aria-label="Fotomatic directory">
            <FotoWordmark />
          </Link>
          <div className="dp-role">
            <span>
              {admin ? <ShieldCheck size={17} /> : <Aperture size={17} />}
            </span>
            <div>
              <strong>{admin ? "Control room" : "Your studio"}</strong>
              <small>
                {admin ? "Admin workspace" : "Photographer workspace"}
              </small>
            </div>
          </div>
          <nav aria-label="Dashboard navigation">
            {nav.map(([label, Icon]) => (
              <button
                key={label}
                onClick={() => go(label)}
                aria-current={section === label ? "page" : undefined}
              >
                <Icon size={19} strokeWidth={1.6} />
                <span>{label}</span>
                {(label === "Messages" || label === "Applications") && (
                  <small>{label === "Messages" ? 2 : 4}</small>
                )}
              </button>
            ))}
          </nav>
          <div className="dp-sidebar-bottom">
            <Link href="/photographers">
              <Compass size={18} /> Discover <ArrowUpRight size={14} />
            </Link>
            {!admin && (
              <button onClick={() => go("Settings")}>
                <Settings size={18} /> Settings
              </button>
            )}
            <div className="dp-user">
              <span>AM</span>
              <div>
                <strong>{admin ? "Admin" : profileName}</strong>
                <small>Demo account</small>
              </div>
            </div>
          </div>
        </aside>
      )}
      <div className="dp-body">
        <header className="dp-header">
          <div>
            {!admin && (
              <Link
                className="sp-wordmark"
                href="/photographers"
                aria-label="Fotomatic directory"
              >
                <FotoWordmark />
              </Link>
            )}
            <span className="dp-mobile-brand">
              <Aperture size={23} />
            </span>
            {admin && <span>Admin</span>}
            {admin && <span className="dp-slash">/</span>}
            {admin && <strong>{section}</strong>}
          </div>
          <div>
            <span className="dp-demo-label">
              <span />
              Demo preview
            </span>
            <button
              aria-label="View notifications"
              onClick={() => go("Activity")}
            >
              <Bell size={19} />
              <i />
            </button>
            {admin ? (
              <span className="dp-avatar">AM</span>
            ) : (
              <button
                className="sp-avatar-button"
                aria-label="Edit profile"
                onClick={() => go("Edit profile")}
              >
                <Camera size={18} />
              </button>
            )}
          </div>
        </header>
        {!admin && (
          <nav className="sp-top-nav" aria-label="Studio navigation">
            {studioNav.map(([label, Icon]) => (
              <button
                key={label}
                onClick={() => go(label)}
                aria-current={section === label ? "page" : undefined}
              >
                <Icon size={16} />
                {label === "Overview" ? "My studio" : label}
              </button>
            ))}
            <button
              onClick={() => go("Edit profile")}
              aria-current={section === "Edit profile" ? "page" : undefined}
            >
              <Settings size={16} /> Edit profile
            </button>
          </nav>
        )}
        <div className="dp-preview-strip">
          <span>Sample data · explore freely</span>
          <Link href={admin ? "/preview/photographer" : "/preview/admin"}>
            {admin ? "Photographer preview" : "Admin preview"}
            <ArrowUpRight size={13} />
          </Link>
        </div>
        <main className="dp-main">
          <div className="dp-heading">
            <div>
              <p>
                {admin ? "THE BIG PICTURE" : "MAKE ROOM FOR YOUR NEXT SHOT"}
              </p>
              <h1>
                {section === "Overview"
                  ? admin
                    ? "At a glance."
                    : "Your studio, in focus."
                  : section + "."}
              </h1>
            </div>
            {section === "Overview" && (
              <button
                className="dp-primary"
                onClick={() => go(admin ? "Applications" : "Edit profile")}
              >
                {admin ? <Users size={16} /> : <Camera size={16} />}{" "}
                {admin ? "Review applications" : "Edit profile"}
                <ArrowUpRight size={15} />
              </button>
            )}
          </div>
          {notice && (
            <div className="dp-notice" role="status">
              <Check size={16} />
              {notice}
              <button aria-label="Dismiss notice" onClick={() => setNotice("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {section === "Overview" && (
            <>
              <div className="dp-metrics">
                {metricItems.map(([label, value, hint, Icon, target]) => (
                  <button key={label} onClick={() => go(target)}>
                    <div>
                      <span>{label}</span>
                      <Icon size={18} />
                    </div>
                    <strong>{value}</strong>
                    <small>
                      {hint}
                      <ArrowUpRight size={14} />
                    </small>
                  </button>
                ))}
              </div>
              <div className="dp-main-grid">
                <div className="dp-left-column">
                  <section className="dp-feature">
                    <DemoImage index={admin ? 3 : 1} />
                    <div className="dp-feature-overlay" />
                    <div className="dp-feature-content">
                      <span>
                        {admin
                          ? "KEEP THE COMMUNITY GROWING"
                          : "YOUR NEXT SESSION"}
                      </span>
                      <h2>
                        {admin
                          ? "Fresh talent.\nNew perspectives."
                          : "Maya & Daniel"}
                      </h2>
                      <p>
                        {admin
                          ? "4 photographers ready for review"
                          : "Wedding · 18 December · Accra"}
                      </p>
                      <button
                        onClick={() => go(admin ? "Applications" : "Bookings")}
                      >
                        {admin ? "Meet the photographers" : "View session"}
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                    <span className="dp-photo-label">Sample photography</span>
                  </section>
                  <section className="dp-panel">
                    <div className="dp-panel-head">
                      <h2>{admin ? "Recent bookings" : "Upcoming sessions"}</h2>
                      <button onClick={() => go("Bookings")}>
                        View all <ArrowUpRight size={14} />
                      </button>
                    </div>
                    {bookingList}
                  </section>
                  <section className="dp-panel">
                    <div className="dp-panel-head">
                      <h2>Recent activity</h2>
                      <button onClick={() => go("Activity")}>
                        View all <ArrowUpRight size={14} />
                      </button>
                    </div>
                    {activity}
                  </section>
                </div>
                <div className="dp-right-column">
                  <section className="dp-panel dp-earnings">{earnings}</section>
                  <section className="dp-availability">
                    <div>
                      <span className="dp-online-dot" />
                      <strong>
                        {admin
                          ? "All systems operational"
                          : available
                            ? "Open for bookings"
                            : "Bookings paused"}
                      </strong>
                    </div>
                    <p>
                      {admin
                        ? "Your platform is running smoothly."
                        : "Your next great project starts here."}
                    </p>
                    <button
                      onClick={() =>
                        admin ? go("Settings") : setAvailable(!available)
                      }
                    >
                      {admin
                        ? "Platform settings"
                        : available
                          ? "Pause availability"
                          : "Open availability"}
                      <ArrowUpRight size={14} />
                    </button>
                  </section>
                  <section className="dp-panel">
                    <div className="dp-panel-head">
                      <h2>{admin ? "New photographers" : "Your portfolio"}</h2>
                      <button
                        onClick={() =>
                          go(admin ? "Photographers" : "Portfolio")
                        }
                        aria-label={
                          admin ? "View photographers" : "Edit portfolio"
                        }
                      >
                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                    <div className="dp-mini-portfolio">
                      {[0, 2, 3].map((i) => (
                        <button
                          key={i}
                          onClick={() =>
                            go(admin ? "Photographers" : "Portfolio")
                          }
                          aria-label={`View sample photo ${i + 1}`}
                        >
                          <DemoImage index={i} />
                        </button>
                      ))}
                    </div>
                    <p className="dp-panel-caption">
                      {admin
                        ? "Discover the newest creatives."
                        : "Good work deserves to be seen."}
                    </p>
                  </section>
                </div>
              </div>
            </>
          )}
          {section === "Bookings" && (
            <section className="dp-panel">
              <div className="dp-panel-head">
                <h2>{selectedSession || "All sessions"}</h2>
                <label className="dp-search">
                  <Search size={16} />
                  <input
                    aria-label="Search bookings"
                    placeholder="Search sessions"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              </div>
              {selectedSession ? (
                <div className="dp-session-detail">
                  <button
                    className="dp-text-button"
                    onClick={() => setSelectedSession(null)}
                  >
                    <ArrowLeft size={15} /> All sessions
                  </button>
                  <DemoImage
                    index={
                      sessions.find((s) => s.name === selectedSession)?.photo ||
                      0
                    }
                  />
                  <h2>{selectedSession}</h2>
                  <p>
                    {sessions.find((s) => s.name === selectedSession)?.type} ·
                    December{" "}
                    {sessions.find((s) => s.name === selectedSession)?.date} ·{" "}
                    {sessions.find((s) => s.name === selectedSession)?.time}
                  </p>
                  <strong>
                    {sessions.find((s) => s.name === selectedSession)?.price}
                  </strong>
                  <button className="dp-primary" onClick={() => go("Messages")}>
                    Message client <MessageCircle size={16} />
                  </button>
                </div>
              ) : (
                bookingList
              )}
            </section>
          )}
          {section === "Earnings" && (
            <div className="dp-main-grid">
              <section className="dp-panel">{earnings}</section>
              <section className="dp-panel">
                <div className="dp-panel-head">
                  <h2>Payments</h2>
                </div>
                {sessions.map((s) => (
                  <div className="dp-payment" key={s.name}>
                    <span>
                      <strong>{s.name}</strong>
                      <small>{s.type}</small>
                    </span>
                    <strong>{s.price}</strong>
                  </div>
                ))}
                <p className="dp-panel-caption">
                  Sample transactions · no funds moved
                </p>
              </section>
            </div>
          )}
          {section === "Activity" && (
            <section className="dp-panel">
              <div className="dp-panel-head">
                <h2>You’re up to date</h2>
                <Bell size={18} />
              </div>
              {activity}
            </section>
          )}
          {section === "Reviews" && (
            <div className="dp-reviews">
              <section className="dp-panel dp-rating">
                <Star size={28} />
                <strong>4.9</strong>
                <p>28 client reviews</p>
                <span>★★★★★</span>
              </section>
              {[
                "Such a calm presence. The photos captured exactly how the day felt.",
                "Made us feel completely at ease. We love every shot.",
              ].map((review, i) => (
                <section className="dp-panel" key={review}>
                  <span className="dp-stars">★★★★★</span>
                  <blockquote>{review}</blockquote>
                  <div className="dp-review-author">
                    <span>{i ? "JM" : "AK"}</span>
                    <div>
                      <strong>{i ? "Jamie Miller" : "Ava King"}</strong>
                      <small>Sample review · Portrait session</small>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          )}
          {section === "Availability" && (
            <section className="dp-panel dp-calendar">
              <div className="dp-panel-head">
                <h2>December 2026</h2>
                <span>Tap a date to toggle</span>
              </div>
              <div className="dp-week">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
              <div className="dp-days">
                <span />
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <button
                    key={d}
                    aria-label={`December ${d}`}
                    aria-pressed={days.includes(d)}
                    onClick={() =>
                      setDays(
                        days.includes(d)
                          ? days.filter((x) => x !== d)
                          : [...days, d],
                      )
                    }
                  >
                    {d}
                    {days.includes(d) && <span />}
                  </button>
                ))}
              </div>
              <p className="dp-panel-caption">
                Highlighted dates are blocked in this preview.
              </p>
            </section>
          )}
          {section === "Messages" && (
            <section className="dp-panel dp-chat">
              <div className="dp-panel-head">
                <h2>Ama Mensah</h2>
                <span className="dp-status is-confirmed">Portrait session</span>
              </div>
              <div className="dp-chat-messages">
                <p>
                  Hi! I love your work. Could we do a few outdoor portraits too?
                </p>
                <p className="is-mine">
                  Absolutely. The light around 4 PM is beautiful.
                </p>
                {sent.map((s, i) => (
                  <p key={i} className="is-mine">
                    {s}
                  </p>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim()) {
                    setSent([...sent, message.trim()]);
                    setMessage("");
                  }
                }}
              >
                <input
                  aria-label="Demo message"
                  placeholder="Write a message…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button className="dp-primary" disabled={!message.trim()}>
                  Send <ArrowUpRight size={16} />
                </button>
              </form>
              <p className="dp-panel-caption">
                Preview only · messages stay in this page
              </p>
            </section>
          )}
          {section === "Edit profile" && !admin && (
            <StudioProfileEditor
              profile={studioProfile}
              onSave={(value) => {
                setStudioProfile(value);
                setProfileName(value.name);
              }}
              onView={() => go("Portfolio")}
            />
          )}
          {section === "Portfolio" && (
            <>
              <div className="dp-portfolio-heading">
                <div>
                  <h2>{profileName}</h2>
                  <p>
                    {studioProfile.location} ·{" "}
                    {studioProfile.specialties.join(" · ")}
                  </p>
                  <p>{studioProfile.bio}</p>
                  <button
                    className="sp-edit-link"
                    onClick={() => go("Edit profile")}
                  >
                    Edit profile <ArrowUpRight size={14} />
                  </button>
                </div>
                <button
                  className="dp-primary"
                  onClick={() =>
                    setNotice(
                      "Photo uploads will be available in your signed-in portfolio.",
                    )
                  }
                >
                  <Plus size={16} /> Add photos
                </button>
              </div>
              <div className="dp-portfolio-grid">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i}>
                    <DemoImage index={i} />
                    <span>Sample photo {i + 1}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {(section === "Applications" ||
            section === "Photographers" ||
            section === "Users") && (
            <section className="dp-panel">
              <div className="dp-panel-head">
                <h2>
                  {section === "Applications" ? "Meet the next wave" : section}
                </h2>
                <label className="dp-search">
                  <Search size={16} />
                  <input
                    aria-label="Search people"
                    placeholder="Search people"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              </div>
              {["Jordan Lee", "Sam Rivera", "Taylor Brooks", "Casey Park"]
                .filter((name) =>
                  name.toLowerCase().includes(query.toLowerCase()),
                )
                .map((name, i) => (
                  <div className="dp-person" key={name}>
                    <DemoImage index={i} />
                    <span>
                      <strong>{name}</strong>
                      <small>
                        {
                          [
                            "Portraits · Accra",
                            "Weddings · Kumasi",
                            "Editorial · London",
                            "Events · Cape Coast",
                          ][i]
                        }
                      </small>
                    </span>
                    {section === "Applications" ? (
                      <div className="dp-person-actions">
                        {decisions[name] ? (
                          <span className="dp-status is-confirmed">
                            {decisions[name]}
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() =>
                                setDecisions({
                                  ...decisions,
                                  [name]: "Approved (demo)",
                                })
                              }
                            >
                              Approve
                            </button>
                            <button
                              onClick={() =>
                                setDecisions({
                                  ...decisions,
                                  [name]: "Declined (demo)",
                                })
                              }
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    ) : (
                      <span className="dp-status is-confirmed">Active</span>
                    )}
                  </div>
                ))}
            </section>
          )}
          {section === "Settings" && (
            <section className="dp-panel dp-settings">
              <div className="dp-panel-head">
                <h2>{admin ? "Platform preferences" : "Your account"}</h2>
                <SlidersHorizontal size={18} />
              </div>
              <label>
                Display name
                <input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                />
              </label>
              <label className="dp-check">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                />
                {admin
                  ? "Accept photographer applications"
                  : "Available for bookings"}
              </label>
              <button
                className="dp-primary"
                onClick={() =>
                  setNotice("Preferences saved for this preview session.")
                }
              >
                Save changes <Check size={16} />
              </button>
            </section>
          )}
          <footer className="dp-footer">
            <span>Less admin. More creating.</span>
            <span>fotomatic © 2026</span>
          </footer>
        </main>
      </div>
      <nav className="dp-mobile-nav" aria-label="Mobile dashboard navigation">
        {nav.slice(0, 5).map(([label, Icon]) => (
          <button
            key={label}
            onClick={() => go(label)}
            aria-current={section === label ? "page" : undefined}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
        <select
          aria-label="More dashboard sections"
          value={
            nav.slice(5).some(([label]) => label === section) ||
            section === "Settings" ||
            section === "Edit profile"
              ? section
              : ""
          }
          onChange={(e) => {
            if (e.target.value) go(e.target.value);
          }}
        >
          <option value="">More</option>
          {nav.slice(5).map(([label]) => (
            <option key={label}>{label}</option>
          ))}
          {!admin && (
            <>
              <option>Edit profile</option>
              <option>Settings</option>
            </>
          )}
        </select>
      </nav>
    </div>
  );
}
