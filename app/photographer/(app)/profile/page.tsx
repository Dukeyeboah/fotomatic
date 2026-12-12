"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublicPhotographerProfileView } from "@/components/public-photographer-profile-view";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { defaultUserDataFromAuth } from "@/lib/firebase/user-profile";
import { directoryPhotographerFromUserData } from "@/lib/photographers-directory";
import { publicPhotographerProfilePath } from "@/lib/public-profile-url";
import { isValidPublicProfileSlug } from "@/lib/public-profile-slug";
import { ExternalLink, Loader2, Pencil } from "lucide-react";

export default function PhotographerProfileEditorPage() {
  const { user, userData, loading } = useAuth();
  const { openLoginModal } = useLoginModal();
  const router = useRouter();

  const preview = useMemo(() => {
    if (!user) return null;
    const data = userData ?? defaultUserDataFromAuth(user);
    return directoryPhotographerFromUserData(data, user.uid);
  }, [user, userData]);

  const publicHref = useMemo(() => {
    const raw = userData?.username?.trim();
    if (!raw || !isValidPublicProfileSlug(raw)) return null;
    return publicPhotographerProfilePath(raw.toLowerCase());
  }, [userData?.username]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-300" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm text-zinc-600">
          <button
            type="button"
            onClick={() =>
              openLoginModal({ redirectTo: "/photographer/profile" })
            }
            className="cursor-pointer font-medium text-amber-900 underline"
          >
            Log in
          </button>{" "}
          to view your profile.
        </p>
      </div>
    );
  }

  const bannerActions = (
    <div className="flex flex-row items-center gap-1.5 sm:flex-col sm:items-end sm:gap-2">
      <button
        type="button"
        onClick={() => router.push("/photographer/profile/edit")}
        aria-label="Edit profile"
        title="Edit profile"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/50 text-white shadow-lg backdrop-blur-md transition hover:bg-black/65 sm:h-10 sm:w-10"
      >
        <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
      </button>
      {publicHref ? (
        <Link
          href={publicHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View public profile"
          title="View public profile"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white shadow-lg backdrop-blur-md transition hover:bg-black/65 sm:h-10 sm:w-10"
        >
          <ExternalLink
            className="h-3.5 w-3.5 sm:h-4 sm:w-4"
            strokeWidth={1.75}
          />
        </Link>
      ) : null}
    </div>
  );

  return (
    <div>
      {preview ? (
        <PublicPhotographerProfileView
          photographer={preview}
          hideBackLink
          hideBookingCta
          hideShare={!publicHref}
          compactChrome
          bannerOverlay={bannerActions}
        />
      ) : null}
    </div>
  );
}
