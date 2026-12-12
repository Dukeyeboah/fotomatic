"use client";

import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { useRouter } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace-shell";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { AdminDateRangeProvider } from "@/contexts/AdminDateRangeContext";

export function AdminLayoutClient({ children }: { children: ReactNode }) {
  const { user, userData, loading } = useAuth();
  const { openLoginModal } = useLoginModal();
  const router = useRouter();
  useEffect(() => {
    if (loading || !user || !userData) return;
    if (userData.role !== "admin") {
      router.replace("/photographers");
    }
  }, [loading, user, userData, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-100 px-4">
        <p className="text-center text-zinc-700">Sign in to access admin.</p>
        <button
          type="button"
          onClick={() => openLoginModal({ redirectTo: "/admin" })}
          className="rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Log in
        </button>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (userData.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <AdminDateRangeProvider>
      <WorkspaceShell role="admin">{children}</WorkspaceShell>
    </AdminDateRangeProvider>
  );
}
