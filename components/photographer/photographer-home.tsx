"use client";

import Link from "next/link";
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
          <p className="foto-eyebrow">Your workspace</p>
          <h1>{name === "Your studio" ? name : `${name}’s studio`}</h1>
        </div>
        <Link href="/photographer/profile" className="foto-workspace-action">
          <Pencil size={16} /> Edit portfolio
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
      <div className="foto-workspace-shortcuts">
        <Link href="/photographer/bookings">
          <Clock size={18} />
          <span>Requests</span>
          <strong>{loading ? "…" : requests}</strong>
          <ArrowUpRight size={16} />
        </Link>
        <Link href="/photographer/calendar">
          <CalendarDays size={18} />
          <span>Availability</span>
          <ArrowUpRight size={16} />
        </Link>
        <Link href="/photographer/messages">
          <MessageCircle size={18} />
          <span>Messages</span>
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="foto-workspace-columns">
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
                        {t.eventType} · {formatThreadDateDisplay(t.eventDate)}
                      </small>
                    </span>
                    <span className={`foto-session-badge ${badge.className}`}>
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
                Set your availability <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
        </section>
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
  );
}
