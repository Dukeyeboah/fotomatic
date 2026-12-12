"use client";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "./config";
import {
  getUserData,
  type PhotographerProfileFields,
  type UserData,
} from "./user-profile";
import { syncPhotographerPublicDirectory } from "./sync-photographer-directory";
import { parsePhotographyFocusesFromFirestore } from "@/lib/photography-focus";

export type StudioProfileChanges = {
  displayName: string;
  photographer: Pick<
    PhotographerProfileFields,
    | "bio"
    | "city"
    | "state"
    | "country"
    | "photographyFocuses"
    | "startingPrice"
    | "eventPricing"
    | "pricingNotes"
    | "instagram"
    | "website"
    | "profileImageUrl"
    | "bannerImageUrl"
    | "galleryImageUrls"
  >;
};
export async function saveStudioProfile(
  uid: string,
  changes: StudioProfileChanges,
): Promise<UserData> {
  const current = await getUserData(uid);
  if (!current || current.role !== "photographer")
    throw new Error(
      "Your photographer account could not be loaded. Refresh and try again.",
    );
  const name = changes.displayName.trim();
  if (!name) throw new Error("Enter your name.");
  const focuses = parsePhotographyFocusesFromFirestore(changes.photographer);
  if (!focuses.length) throw new Error("Choose at least one specialty.");
  const price = changes.photographer.startingPrice;
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 1 ||
    price > 9999
  )
    throw new Error("Starting prices must be between $1 and $9,999.");
  for (const row of changes.photographer.eventPricing ?? []) {
    if (
      !Number.isFinite(row.startingPrice) ||
      row.startingPrice < 1 ||
      row.startingPrice > 9999
    )
      throw new Error("Check your specialty prices.");
  }
  const photographer: PhotographerProfileFields = {
    ...current.photographer,
    ...changes.photographer,
    photographyFocuses: focuses,
    photographyFocus: focuses.join(", "),
    style: focuses.join(", "),
    hourlyRate: price,
  };
  const updated: UserData = {
    ...current,
    displayName: name,
    city: photographer.city || "",
    state: photographer.state || "",
    country: photographer.country || "",
    photographer,
    uid,
  };
  const batch = writeBatch(db);
  // Only editable fields are written; role, username ownership, billing and contact privacy remain untouched.
  batch.set(
    doc(db, "users", uid),
    {
      displayName: name,
      city: updated.city,
      state: updated.state,
      country: updated.country,
      photographer: changes.photographer,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  const ready = await syncPhotographerPublicDirectory(updated, uid, batch);
  if (!ready)
    throw new Error(
      "Could not prepare your public profile. Nothing was saved. Please retry.",
    );
  await batch.commit();
  return updated;
}
