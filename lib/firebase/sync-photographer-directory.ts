"use client";

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  type WriteBatch,
} from "firebase/firestore";
import { db } from "./config";
import type { UserData } from "./user-profile";
import { normalizePublicProfileSlug } from "@/lib/public-profile-slug";
import { serializePhotographyFocuses } from "@/lib/photography-focus";
import { parsePhotographyFocusesFromFirestore } from "@/lib/photography-focus";
import {
  sanitizeEventPricingRows,
  sanitizePricingNotes,
} from "@/lib/photographer-pricing";
import { PHOTOGRAPHY_FOCUS_OPTIONS } from "@/lib/photography-focus";

/**
 * Pushes the photographer’s profile into the public `photographers` collection
 * (doc id `p-{uid}` or their configured `photographer.directoryId`).
 *
 * Denormalizes `profileSlug` from `users.username` so `/photographer/{slug}` queries work
 * without reading private `users` documents.
 */
export async function syncPhotographerPublicDirectory(
  userData: UserData,
  /** Prefer Auth `uid` when the user doc might omit `uid`. */
  authUid?: string | null,
  batch?: WriteBatch,
): Promise<boolean> {
  if (userData.role !== "photographer") return true;
  const uid = (authUid ?? userData.uid ?? "").trim();
  if (!uid) {
    console.error("syncPhotographerPublicDirectory: missing uid");
    return false;
  }
  const ph = userData.photographer ?? {};
  const docId = (ph.directoryId?.trim() || `p-${uid}`).trim();

  const listingRef = doc(db, "photographers", docId);
  let existingSnap;
  try {
    existingSnap = await getDoc(listingRef);
  } catch (error) {
    console.error("Cannot read public listing", error);
    return false;
  }
  if (!existingSnap.exists() && docId !== `p-${uid}`) return false;
  if (existingSnap.exists()) {
    const cur = existingSnap.data() as {
      listed?: unknown;
      applicantUserId?: string;
    };
    if (cur.applicantUserId !== uid) return false;
    if (cur.listed === false) {
      // Admin removed this listing from the public directory; do not recreate it.
      return true;
    }
  }

  const city = (ph.city ?? userData.city ?? "").trim();
  const state = (ph.state ?? userData.state ?? "").trim();
  const country = (ph.country ?? userData.country ?? "").trim();
  const location =
    city && state ? `${city}, ${state}` : city || state || country || null;

  const displayName =
    userData.displayName?.trim() || userData.username?.trim() || "Photographer";
  const nameParts = displayName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || "Photographer";
  const lastName =
    nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined;

  const rateRaw =
    typeof ph.startingPrice === "number" && ph.startingPrice > 0
      ? ph.startingPrice
      : typeof ph.hourlyRate === "number" && ph.hourlyRate > 0
        ? ph.hourlyRate
        : 150;
  const rate = rateRaw;
  const focuses = parsePhotographyFocusesFromFirestore({
    photographyFocuses: ph.photographyFocuses,
    photographyFocus: ph.photographyFocus ?? ph.style,
  });
  const focusSummary = serializePhotographyFocuses(focuses);
  const eventPricing = sanitizeEventPricingRows(ph.eventPricing ?? [], [
    ...PHOTOGRAPHY_FOCUS_OPTIONS,
    ...focuses,
  ]);
  const pricingNotes = sanitizePricingNotes(ph.pricingNotes);

  const profileSlugRaw = normalizePublicProfileSlug(
    (userData.username ?? "").trim(),
  );
  const profileSlug = profileSlugRaw.length >= 3 ? profileSlugRaw : null;

  try {
    const payload = {
      applicantUserId: uid,
      listed: true,
      status: existingSnap.exists() ? existingSnap.data().status : "approved",
      profileSlug,
      firstName,
      lastName: lastName ?? null,
      name: displayName,
      email: userData.email ?? null,
      city: city || null,
      state: state || null,
      country: country || null,
      location,
      bio: ph.bio ?? null,
      interests: ph.interests ?? null,
      bannerImageUrl: ph.bannerImageUrl ?? null,
      website: ph.website ?? null,
      instagram: ph.instagram ?? null,
      twitter: ph.twitter ?? null,
      facebook: ph.facebook ?? null,
      portfolioLinks: ph.portfolioUrl ?? null,
      photographyFocus: focusSummary || ph.photographyFocus || ph.style || null,
      photographyFocuses: focuses.length > 0 ? focuses : null,
      eventPricing: eventPricing.length > 0 ? eventPricing : null,
      pricingNotes: pricingNotes || null,
      startingPrice: rate,
      serviceArea: ph.serviceArea ?? null,
      openToOtherAreas: ph.openToOtherAreas === true,
      phone: ph.phone ?? null,
      phoneContact: ph.phoneContact === true,
      emailContact: ph.emailContact === true,
      publicPhoneOnProfile:
        typeof ph.publicPhoneOnProfile === "boolean"
          ? ph.publicPhoneOnProfile
          : ph.phoneContact === true,
      publicEmailOnProfile:
        typeof ph.publicEmailOnProfile === "boolean"
          ? ph.publicEmailOnProfile
          : ph.emailContact === true,
      startingHourlyRate: rate,
      photoUrl: ph.profileImageUrl ?? userData.photoURL ?? null,
      galleryImageUrls:
        Array.isArray(ph.galleryImageUrls) && ph.galleryImageUrls.length > 0
          ? ph.galleryImageUrls
              .map((u) => (typeof u === "string" ? u.trim() : ""))
              .filter(Boolean)
              .slice(0, 20)
          : null,
      updatedAt: serverTimestamp(),
    };
    if (batch) batch.set(listingRef, payload, { merge: true });
    else await setDoc(listingRef, payload, { merge: true });
    return true;
  } catch (e) {
    console.error("syncPhotographerPublicDirectory", e);
    return false;
  }
}
