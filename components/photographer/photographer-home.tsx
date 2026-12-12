"use client";

import Link from "next/link";
import { FotoPhoto } from "@/components/foto-gallery";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  DollarSign,
  Star,
  Pencil,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePhotographerBookingThreads } from "@/contexts/PhotographerBookingThreadsContext";
import { usePhotographerDirectoryReviewStats } from "@/lib/hooks/use-directory-review-stats";
import {
  countActiveUpcomingBookings,
  countOpenBookingRequests,
  earningsChartPointsFromThreads,
  earningsThisMonthFromThreads,
  formatThreadDateDisplay,
  threadsToActivityFeedItems,
  effectivePhotographerDirectoryId,
} from "@/lib/photographer-booking-dashboard";
import { PhotographerStatCard } from "@/components/photographer/photographer-stat-card";
import { PhotographerEarningsChart } from "@/components/photographer/photographer-earnings-chart";
import { PhotographerActivityFeed } from "@/components/photographer/photographer-activity-feed";
import { bookingStatusBadge } from "@/lib/booking-status-display";

export function PhotographerHome() {
  const { user, userData } = useAuth();
  const { threads, loading } = usePhotographerBookingThreads();
  const stats = usePhotographerDirectoryReviewStats();
  const listingId = user
    ? effectivePhotographerDirectoryId(
        user.uid,
        userData?.photographer?.directoryId,
      )
    : "";
  const rating = stats.get(listingId);
  const requests = countOpenBookingRequests(threads);
  const earnings = earningsThisMonthFromThreads(threads);
  const sessions = threads
    .filter((t) =>
      [
        "accepted_pending_payment",
        "confirmed",
        "pending_client_response",
      ].includes(t.status),
    )
    .slice(0, 5);
  const activity = threadsToActivityFeedItems(threads).slice(0, 5);
  const name = userData?.displayName?.trim().split(" ")[0] || "Your studio";
  return (
    <div className="foto-workspace foto-studio-dashboard">
      <div className="foto-workspace-heading">
        <div>
          <p className="foto-eyebrow">Your work. Your story.</p>
          <h1>
            {name === "Your studio"
              ? "Your studio, in focus."
              : `${name}’s studio.`}
          </h1>
        </div>
        <Link
          href="/photographer/profile/edit"
          className="foto-workspace-action"
        >
          <Pencil size={16} /> Edit profile
        </Link>
      </div>
      <div className="foto-metric-grid">
        <PhotographerStatCard
          label="Requests"
          valueDisplay={loading ? "…" : String(requests)}
          subtext="Awaiting you"
          icon={Clock}
          viewHref="/photographer/bookings"
        />
        <PhotographerStatCard
          label="Bookings"
          valueDisplay={
            loading ? "…" : String(countActiveUpcomingBookings(threads))
          }
          subtext="Active sessions"
          icon={CalendarDays}
          viewHref="/photographer/bookings"
        />
        <PhotographerStatCard
          label="This month"
          valueDisplay={loading ? "…" : `$${earnings.toLocaleString()}`}
          subtext="Confirmed earnings"
          icon={DollarSign}
          viewHref="/photographer/earnings"
        />
        <PhotographerStatCard
          label="Rating"
          valueDisplay={rating?.count ? rating.average.toFixed(1) : "—"}
          subtext={rating?.count ? `${rating.count} reviews` : "No reviews yet"}
          icon={Star}
          viewHref="/photographer/reviews"
        />
      </div>
      <div className="live-overview-grid">
        <div>
          <section className="dp-feature live-feature">
            <FotoPhoto
              src={
                userData?.photographer?.bannerImageUrl ||
                userData?.photographer?.galleryImageUrls?.[0] ||
                userData?.photographer?.profileImageUrl
              }
              alt="Your photography"
            />
            <div className="dp-feature-overlay" />
            <div className="dp-feature-content">
              <span>
                {sessions.length ? "YOUR NEXT SESSION" : "YOUR NEXT CHAPTER"}
              </span>
              <h2>{sessions[0]?.clientName || "Make space for great work."}</h2>
              <p>
                {sessions[0]
                  ? `${sessions[0].eventType} · ${formatThreadDateDisplay(sessions[0].eventDate)}`
                  : "Your portfolio. Your people. Your studio."}
              </p>
              <Link
                href={
                  sessions[0]
                    ? `/photographer/bookings?thread=${encodeURIComponent(sessions[0].id ?? "")}`
                    : "/photographer/profile/edit"
                }
              >
                {sessions[0] ? "View session" : "Build your portfolio"}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
          <div className="live-session-panels">
            <section className="foto-workspace-panel">
              <div className="foto-panel-heading">
                <h2>Upcoming sessions</h2>
                <Link href="/photographer/bookings">
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>
              {loading ? (
                <p className="foto-workspace-empty">Loading sessions…</p>
              ) : sessions.length ? (
                <div className="foto-session-list">
                  {sessions.map((t) => {
                    const badge = bookingStatusBadge(t.status);
                    return (
                      <Link
                        key={t.id}
                        href={`/photographer/bookings?thread=${encodeURIComponent(t.id ?? "")}`}
                        className="foto-session-row"
                      >
                        <span className="foto-session-icon">
                          <CalendarDays size={21} />
                        </span>
                        <span>
                          <strong>{t.clientName}</strong>
                          <small>
                            {t.eventType} ·{" "}
                            {formatThreadDateDisplay(t.eventDate)}
                          </small>
                        </span>
                        <span
                          className={`foto-session-badge ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <ArrowUpRight size={15} />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="foto-workspace-empty">
                  <CalendarDays size={28} />
                  <p>No upcoming sessions</p>
                  <Link href="/photographer/calendar">
                    Open calendar <ArrowUpRight size={14} />
                  </Link>
                </div>
              )}
            </section>
          </div>
          <section className="foto-workspace-panel foto-activity-panel">
            <div className="foto-panel-heading">
              <h2>Recent activity</h2>
              <Link href="/photographer/bookings">
                Bookings <ArrowUpRight size={15} />
              </Link>
            </div>
            {loading ? (
              <p className="foto-workspace-empty">Loading activity…</p>
            ) : activity.length ? (
              <PhotographerActivityFeed items={activity} />
            ) : (
              <p className="foto-workspace-empty">You’re all caught up.</p>
            )}
          </section>
        </div>
        <div className="live-overview-right">
          <section className="foto-workspace-panel">
            <div className="foto-panel-heading">
              <h2>Earnings</h2>
              <Link href="/photographer/earnings">
                Details <ArrowUpRight size={15} />
              </Link>
            </div>
            <p className="foto-earnings-total">
              ${earnings.toLocaleString()}
              <span>This month</span>
            </p>
            <PhotographerEarningsChart
              points={earningsChartPointsFromThreads(threads)}
            />
          </section>

          <section className="dp-availability">
            <div>
              <strong>
                {requests
                  ? `${requests} new requests`
                  : "You’re all caught up."}
              </strong>
            </div>
            <p>Keep your next projects moving.</p>
            <Link href="/photographer/bookings">
              View requests <ArrowUpRight size={14} />
            </Link>
          </section>
          <section className="dp-panel">
            <div className="dp-panel-head">
              <h2>Your portfolio</h2>
              <Link href="/photographer/profile">
                View <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="dp-mini-portfolio">
              {(userData?.photographer?.galleryImageUrls ?? [])
                .slice(0, 3)
                .map((url, i) => (
                  <Link href="/photographer/profile" key={url}>
                    <FotoPhoto src={url} alt={`Portfolio photo ${i + 1}`} />
                  </Link>
                ))}
            </div>
            <Link className="sp-edit-link" href="/photographer/profile/edit">
              Edit profile <ArrowUpRight size={14} />
            </Link>
          </section>
          <div className="foto-workspace-shortcuts">
            <Link href="/photographer/calendar">
              <CalendarDays size={18} />
              <span>Calendar</span>
            </Link>
            <Link href="/photographer/messages">
              <MessageCircle size={18} />
              <span>Messages</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
