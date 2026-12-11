"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Aperture,
  Check,
  Camera,
} from "lucide-react";
import { MarketingImage } from "@/components/marketing-image";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { JoinPhotographerModal } from "@/components/join-photographer-modal";
import { saveNewsletterLead } from "@/lib/firebase/firestore";
import { FotoWordmark } from "@/components/foto-wordmark";
import { ScrollReveal } from "@/components/scroll-reveal";

export function LandingPage({
  photographerEntry = false,
}: {
  photographerEntry?: boolean;
}) {
  const { userData } = useAuth();
  const { openLoginModal } = useLoginModal();
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinKey, setJoinKey] = useState(0);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle",
  );
  const join = () => {
    setJoinKey((k) => k + 1);
    setJoinOpen(true);
  };
  const login = () =>
    openLoginModal(
      photographerEntry ? { redirectTo: "/photographer" } : undefined,
    );
  async function subscribe(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const ok = await saveNewsletterLead(email.trim());
      setStatus(ok ? "ok" : "err");
      if (ok) setEmail("");
    } catch {
      setStatus("err");
    }
  }

  return (
    <div className="foto-site">
      <a href="#main-content" className="foto-skip">
        Skip to content
      </a>
      <header className="foto-nav">
        <Link href="/" aria-label="Fotomatic home">
          <FotoWordmark />
        </Link>
        <nav aria-label="Main navigation" className="foto-nav-links">
          <Link href="/photographers">Find a photographer</Link>
          <a href="#how-it-works">How it works</a>
          <a href="#for-photographers">For photographers</a>
        </nav>
        <button onClick={login} className="foto-login">
          Log in <ArrowUpRight size={16} />
        </button>
      </header>

      <main id="main-content">
        <section className="foto-hero foto-container">
          <div className="foto-hero-copy">
            <p className="foto-eyebrow">
              <span className="foto-live-dot" /> A little less searching. A lot
              more creating.
            </p>
            <h1>
              {photographerEntry ? (
                <>
                  Your next gig.
                  <br />
                  Your best <span>shot.</span>
                </>
              ) : (
                <>
                  Good moments.
                  <br />
                  Great <span>photographers.</span>
                </>
              )}
            </h1>
            <div className="foto-hero-bottom">
              <p>
                {photographerEntry
                  ? "Show your work. Connect with clients. Keep every booking in one place. This is your space to grow."
                  : "Find a photographer you love. Book your shoot. Make something worth keeping."}
              </p>
              <div className="foto-actions">
                {photographerEntry ? (
                  <button onClick={login} className="foto-button">
                    Open your studio <ArrowUpRight size={19} />
                  </button>
                ) : (
                  <Link href="/photographers" className="foto-button">
                    Find your photographer <ArrowUpRight size={19} />
                  </Link>
                )}
                <button
                  onClick={join}
                  disabled={userData?.role === "photographer"}
                  className="foto-text-button"
                >
                  {photographerEntry
                    ? "Join as a photographer"
                    : "I’m a photographer"}{" "}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
          <div
            className="foto-photo-grid"
            aria-label="Moments captured through photography"
          >
            <div className="foto-photo foto-photo-main">
              <MarketingImage
                file={
                  photographerEntry ? "photographer1.jpeg" : "fotomatic0.jpg"
                }
                alt={
                  photographerEntry
                    ? "Photographer at work with a camera"
                    : "Graduate celebrating in a cap and gown"
                }
                fill
                priority
                sizes="(max-width: 700px) 70vw, 55vw"
              />
              <div className="foto-photo-caption">
                <span>
                  {photographerEntry
                    ? "Behind every great moment."
                    : "The next chapter starts here."}
                </span>
                <span>01 / 03</span>
              </div>
            </div>
            <div className="foto-photo foto-photo-second">
              <MarketingImage
                file="fotomatic1.jpg"
                alt="A couple sharing a quiet moment on their wedding day"
                fill
                priority
                sizes="(max-width: 700px) 30vw, 25vw"
              />
              <span className="foto-image-tag">Made to remember</span>
            </div>
            <div className="foto-photo foto-photo-third">
              <MarketingImage
                file="fotomatic2.jpg"
                alt="An intimate outdoor couple portrait"
                fill
                sizes="25vw"
              />
            </div>
            <div className="foto-photo-note">
              <Aperture size={28} strokeWidth={1.2} />
              <p>
                Real connections.
                <br />
                Beautifully captured.
              </p>
              <ArrowUpRight size={21} />
            </div>
          </div>
          <div className="foto-category-line">
            <span>Every kind of moment.</span>
            <span>Portraits</span>
            <i>✳</i>
            <span>Weddings</span>
            <i>✳</i>
            <span>Graduations</span>
            <i>✳</i>
            <span>Events</span>
          </div>
        </section>

        <ScrollReveal className="foto-section foto-container" id="how-it-works">
          <div className="foto-section-heading">
            <div>
              <p className="foto-eyebrow">Less admin. More memories.</p>
              <h2>
                A great shoot starts
                <br />
                with a simple connection.
              </h2>
            </div>
            <Link href="/photographers" className="foto-text-button">
              Explore photographers <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="foto-steps">
            {[
              [
                "01",
                "Find your person.",
                "Explore portfolios, compare styles, and find someone who sees your vision.",
              ],
              [
                "02",
                "Make it a date.",
                "Send a booking request. Agree on the details directly with your photographer.",
              ],
              [
                "03",
                "Be in the moment.",
                "Show up, be yourself, and let your photographer take it from there.",
              ],
            ].map(([n, title, copy]) => (
              <div key={n} className="foto-step">
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal className="foto-container" id="for-photographers">
          <section className="foto-for-creators">
            <div className="foto-creator-image">
              <MarketingImage
                file="photographer1.jpeg"
                alt="Photographer composing a shot"
                fill
                sizes="(max-width: 700px) 100vw, 45vw"
              />
              <span className="foto-image-tag">
                <Camera size={15} /> Your craft. Your business.
              </span>
            </div>
            <div className="foto-creator-copy">
              <p className="foto-eyebrow">
                Made for the people behind the lens
              </p>
              <h2>
                You focus on
                <br />
                the good shots.
                <br />
                <span>
                  We’ll help with
                  <br />
                  the next gig.
                </span>
              </h2>
              <p>
                A home for your portfolio. A place to connect with clients. A
                simpler way to manage your bookings.
              </p>
              <ul>
                {[
                  "Let your work do the talking",
                  "Keep requests and messages together",
                  "Manage your shoots in one place",
                ].map((t) => (
                  <li key={t}>
                    <Check size={16} />
                    {t}
                  </li>
                ))}
              </ul>
              <button
                onClick={join}
                disabled={userData?.role === "photographer"}
                className="foto-button foto-button-light"
              >
                Join as a photographer <ArrowUpRight size={19} />
              </button>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal className="foto-closing foto-container">
          <p className="foto-eyebrow">
            Big milestones. Small moments. All yours.
          </p>
          <h2>
            Make it a moment
            <br />
            <span>worth keeping.</span>
          </h2>
          <Link href="/photographers" className="foto-button">
            Find your photographer <ArrowUpRight size={19} />
          </Link>
        </ScrollReveal>
      </main>

      <footer className="foto-footer foto-container">
        <div>
          <Link href="/" aria-label="Fotomatic home">
            <FotoWordmark />
          </Link>
          <p>Good people. Great photography.</p>
        </div>
        <form onSubmit={subscribe}>
          <label htmlFor="foto-email">Fresh inspiration, occasionally.</label>
          <div>
            <input
              id="foto-email"
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setStatus("idle");
              }}
            />
            <button
              type="submit"
              disabled={status === "loading"}
              aria-label="Subscribe to updates"
            >
              <ArrowRight size={20} />
            </button>
          </div>
          <p role="status">
            {status === "ok"
              ? "You’re on the list."
              : status === "err"
                ? "Couldn’t subscribe. Please try again."
                : ""}
          </p>
        </form>
        <div className="foto-footer-bottom">
          <span>© {new Date().getFullYear()} Fotomatic</span>
          <nav aria-label="Footer navigation">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <span>Life happens. Capture it.</span>
        </div>
      </footer>
      <JoinPhotographerModal
        key={joinKey}
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
      />
    </div>
  );
}
