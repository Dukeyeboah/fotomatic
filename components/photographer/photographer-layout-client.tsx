"use client";

import Link from "next/link";
import { DashboardPreview } from "@/components/dashboard-preview";
import {
  FotoHeaderSearch,
  FotoMobileNavigation,
  useMobileHeaderVisible,
} from "@/components/foto-app-navigation";
import { type ReactNode, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { LandingPage } from "@/components/landing-page";
import { FotoWordmark } from "@/components/foto-wordmark";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/notification-bell";
import { PhotographerAccountMenu } from "@/components/photographer/photographer-account-menu";
import { PhotographerProfileSetupModal } from "@/components/photographer-profile-setup-modal";
import { PhotographerBookingThreadsProvider } from "@/contexts/PhotographerBookingThreadsContext";
import { syncPhotographerPublicDirectory } from "@/lib/firebase/sync-photographer-directory";

export function PhotographerLayoutClient({
  children,
}: {
  children: ReactNode;
}) {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const headerVisible = useMobileHeaderVisible();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || !user || !userData) return;
    if (userData.role !== "photographer") {
      router.replace("/photographers");
    }
  }, [loading, user, userData, router]);

  /** Keep `photographers` in sync with `users` after login or refresh. */
  useEffect(() => {
    if (!user || !userData || userData.role !== "photographer") return;
    let cancelled = false;
    (async () => {
      const ok = await syncPhotographerPublicDirectory(
        { ...userData, uid: userData.uid ?? user.uid },
        user.uid,
      );
      if (!ok && !cancelled) {
        console.warn(
          "Fotomatic: directory sync failed (check Firestore rules and network).",
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, userData]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  if (!user) {
    if (
      process.env.NODE_ENV === "development" &&
      pathname === "/photographer/dashboard"
    )
      return <DashboardPreview role="photographer" />;
    return <LandingPage photographerEntry />;
  }

  if (!userData || userData.role !== "photographer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  return (
    <PhotographerBookingThreadsProvider>
      <div className="foto-studio flex min-h-[100dvh] flex-col bg-[#f9f9f6]">
        <header
          className={`foto-app-header sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 pt-[max(0px,env(safe-area-inset-top))] backdrop-blur ${headerVisible ? "" : "foto-app-header-hidden"}`}
        >
          <div className="mx-auto flex h-14 w-full max-w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <Link
              href="/photographer"
              className="flex min-w-0 items-center gap-1.5 sm:gap-2.5"
              aria-label="Fotomatic photographer home"
            >
              <FotoWordmark />
            </Link>
            <FotoHeaderSearch />
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <NotificationBell />
              <PhotographerAccountMenu />
            </div>
          </div>
          <nav aria-label="Studio navigation" className="foto-studio-nav">
            {[
              ["/photographer", "Discover"],
              ["/photographer/dashboard", "Overview"],
              ["/photographer/bookings", "Bookings"],
              ["/photographer/messages", "Messages"],
              ["/photographer/calendar", "Calendar"],
              ["/photographer/earnings", "Earnings"],
              ["/photographer/reviews", "Reviews"],
              ["/photographer/profile", "My portfolio"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="flex w-full min-w-0 flex-1 flex-col pb-24">
          {children}
        </main>
        <FotoMobileNavigation />

        <footer className="mt-auto border-t border-zinc-200/70 bg-[#f9f9f6]">
          <div className="mx-auto flex w-full flex-col items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-zinc-400 sm:text-sm">
              <Link
                href="/privacy"
                className="transition-colors hover:text-zinc-600"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-zinc-600"
              >
                Terms &amp; conditions
              </Link>
              <Link
                href="/photographer/contact"
                className="transition-colors hover:text-zinc-600"
              >
                Contact support
              </Link>
            </nav>
            <p className="text-xs font-medium text-zinc-600">
              © Fotomatic 2026
            </p>
          </div>
        </footer>

        <PhotographerProfileSetupModal />
      </div>
    </PhotographerBookingThreadsProvider>
  );
}
