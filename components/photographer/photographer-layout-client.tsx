"use client";

import Link from "next/link";
import { type ReactNode, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { redirect, useRouter, usePathname } from "next/navigation";
import { LandingPage } from "@/components/landing-page";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { PhotographerBookingThreadsProvider } from "@/contexts/PhotographerBookingThreadsContext";
import { WorkspaceShell } from "@/components/workspace-shell";

export function PhotographerLayoutClient({
  children,
}: {
  children: ReactNode;
}) {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const { openLoginModal } = useLoginModal();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || !user || !userData) return;
    if (userData.role !== "photographer") {
      router.replace("/photographers");
    }
  }, [loading, user, userData, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  if (!user) {
    if (pathname === "/photographer") return <LandingPage photographerEntry />;
    return (
      <div className="live-signin">
        <h1>Your studio awaits.</h1>
        <button
          className="dp-primary"
          onClick={() => openLoginModal({ redirectTo: pathname })}
        >
          Log in
        </button>
        {process.env.NODE_ENV === "development" && (
          <Link href="/preview/photographer">Explore the demo</Link>
        )}
      </div>
    );
  }

  if (!userData || userData.role !== "photographer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  if (pathname === "/photographer" || pathname === "/photographer/directory") {
    redirect("/photographers");
  }

  return (
    <PhotographerBookingThreadsProvider>
      <WorkspaceShell role="photographer">{children}</WorkspaceShell>
    </PhotographerBookingThreadsProvider>
  );
}
