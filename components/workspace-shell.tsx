"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Camera,
  Clock,
  CreditCard,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Star,
  Users,
  Inbox,
  Bell,
  Compass,
} from "lucide-react";
import { FotoWordmark } from "@/components/foto-wordmark";
import { NotificationBell } from "@/components/notification-bell";
import { PhotographerAccountMenu } from "@/components/photographer/photographer-account-menu";
import { AdminAccountMenu } from "@/components/admin/admin-account-menu";
import { FotoHeaderSearch } from "@/components/foto-app-navigation";
const studio = [
  ["/photographer/dashboard", "My studio", LayoutDashboard],
  ["/photographer/bookings", "Bookings", CalendarDays],
  ["/photographer/messages", "Messages", MessageCircle],
  ["/photographer/calendar", "Calendar", Clock],
  ["/photographer/profile", "Portfolio", Camera],
  ["/photographer/earnings", "Earnings", CreditCard],
  ["/photographer/reviews", "Reviews", Star],
  ["/photographer/notifications", "Activity", Bell],
  ["/photographer/profile/edit", "Edit profile", Settings],
] as const;
const adminNav = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/bookings", "Bookings", CalendarDays],
  ["/admin/inbox", "Applications", Inbox],
  ["/admin/photographers", "Photographers", Camera],
  ["/admin/users", "Users", Users],
  ["/admin/messages", "Messages", MessageCircle],
  ["/admin/notifications", "Activity", Bell],
  ["/admin/settings/system", "Settings", Settings],
] as const;
export function WorkspaceShell({
  role,
  children,
}: {
  role: "photographer" | "admin";
  children: ReactNode;
}) {
  const path = usePathname();
  const admin = role === "admin";
  const links = admin ? adminNav : studio;
  return (
    <div
      className={`dp-app sp-app live-workspace ${admin ? "live-admin" : "live-studio"}`}
    >
      <div className="dp-body">
        <header className="dp-header">
          <Link
            href={admin ? "/admin" : "/photographer/dashboard"}
            aria-label="Fotomatic workspace"
          >
            <FotoWordmark />
          </Link>
          <FotoHeaderSearch />
          <div>
            <Link href="/photographers" className="live-discover">
              <Compass size={16} /> Discover
            </Link>
            <NotificationBell />
            {admin ? <AdminAccountMenu /> : <PhotographerAccountMenu />}
          </div>
        </header>
        <nav
          className="sp-top-nav"
          aria-label={admin ? "Admin navigation" : "Studio navigation"}
        >
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={
                path === href ||
                (!admin &&
                  path === "/photographer" &&
                  href === "/photographer/dashboard")
                  ? "page"
                  : undefined
              }
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <main className="live-workspace-content">{children}</main>
        <footer className="dp-footer live-footer">
          <span>Less admin. More creating.</span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href={admin ? "/contact" : "/photographer/contact"}>
              Support
            </Link>
          </div>
        </footer>
      </div>
      <nav className="live-mobile-nav" aria-label="Mobile workspace navigation">
        {links.slice(0, 5).map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href ||
              (!admin &&
                path === "/photographer" &&
                href === "/photographer/dashboard")
                ? "page"
                : undefined
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
