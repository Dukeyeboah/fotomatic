"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Search,
  LayoutDashboard,
  Compass,
  Bookmark,
  CalendarDays,
  MessageCircle,
  UserRound,
  X,
} from "lucide-react";
import { useFotoBrowse } from "@/contexts/FotoBrowseContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";

export function useMobileHeaderVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const next = Math.max(0, window.scrollY);
      if (Math.abs(next - last) < 8) return;
      setVisible(next < 60 || next < last);
      last = next;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return visible;
}

export function FotoDirectorySearch({
  className = "",
}: {
  className?: string;
}) {
  const { query, setQuery } = useFotoBrowse();
  return (
    <div className={`foto-app-search ${className}`}>
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        aria-label="Search photographers"
        placeholder="Search photographers"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query ? (
        <button onClick={() => setQuery("")} aria-label="Clear search">
          <X size={15} />
        </button>
      ) : null}
    </div>
  );
}

export function FotoHeaderSearch() {
  const path = usePathname();
  return [
    "/photographers",
    "/photographer",
    "/photographer/directory",
  ].includes(path) ? (
    <FotoDirectorySearch className="foto-desktop-search" />
  ) : null;
}

export function FotoMobileNavigation() {
  const path = usePathname();
  const { user, userData } = useAuth();
  const { openLoginModal } = useLoginModal();
  const studio = userData?.role === "photographer";
  const items = [
    {
      href: studio ? "/photographer" : "/photographers",
      label: "Discover",
      icon: Compass,
      public: true,
    },
    {
      href: studio ? "/photographer/dashboard" : "/saved",
      label: studio ? "Studio" : "Saved",
      icon: studio ? LayoutDashboard : Bookmark,
    },
    {
      href: studio ? "/photographer/bookings" : "/bookings",
      label: "Bookings",
      icon: CalendarDays,
    },
    {
      href: studio ? "/photographer/messages" : "/messages",
      label: "Inbox",
      icon: MessageCircle,
    },
    {
      href: studio ? "/photographer/profile" : "/profile",
      label: "Profile",
      icon: UserRound,
    },
  ];
  return (
    <nav className="foto-mobile-nav" aria-label="Mobile navigation">
      {items.map(({ href, label, icon: Icon, public: publicLink }) => {
        const active =
          path === href ||
          (label === "Discover" &&
            (path.startsWith("/photographers/") ||
              (!studio && path.startsWith("/photographer/"))));
        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              if (!user && !publicLink) {
                e.preventDefault();
                openLoginModal({ redirectTo: href });
              }
            }}
          >
            <Icon size={21} strokeWidth={active ? 2 : 1.6} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
