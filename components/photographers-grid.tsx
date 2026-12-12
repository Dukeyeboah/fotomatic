"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookingRequestModal } from "@/components/booking-request-modal";
import {
  type DirectoryPhotographer,
  directoryPhotographerHeroImageUrl,
} from "@/lib/photographers-directory";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import {
  MapPin,
  Search,
  Eye,
  CalendarPlus,
  ArrowUpRight,
  Bookmark,
  Camera,
} from "lucide-react";
import { PhotographerPublicDetailModal } from "@/components/photographer-public-detail-modal";
import { CannotFavoriteSelfDialog } from "@/components/cannot-favorite-self-dialog";
import { useSavedPhotographerIds } from "@/lib/hooks/use-saved-photographer-ids";
import { usePhotographersDirectoryState } from "@/lib/hooks/use-merged-directory-photographers";
import { publicPhotographerProfilePath } from "@/lib/public-profile-url";
import { isOwnDirectoryPhotographerListing } from "@/lib/directory-photographer-self";
import { usePhotographerDirectoryReviewStats } from "@/lib/hooks/use-directory-review-stats";
import { StarRow } from "@/components/photographer-reviews-panel";
import { formatDirectoryStartingPrice } from "@/lib/photographer-pricing";
import {
  PHOTOGRAPHY_FOCUS_OPTIONS,
  parsePhotographyFocusesFromFirestore,
} from "@/lib/photography-focus";

type SortMode =
  | "featured"
  | "rating"
  | "name-asc"
  | "name-desc"
  | "price-asc"
  | "price-desc";

function getPhotographerName(p: DirectoryPhotographer): string {
  if (p.lastName) return `${p.firstName} ${p.lastName}`.trim();
  return p.firstName;
}

function formatStartingRate(p: DirectoryPhotographer): string {
  return formatDirectoryStartingPrice(p);
}

function formatLocation(p: DirectoryPhotographer): string {
  const city = p.city?.trim();
  const state = p.state?.trim();
  const country = p.country?.trim();
  if (city && state && country) return `${city}, ${state} · ${country}`;
  if (city && state) return `${city}, ${state}`;
  if (state && country) return `${state} · ${country}`;
  if (state) return `${state}, United States`;
  if (city) return city;
  return "Location coming soon";
}

function startingPriceValue(p: DirectoryPhotographer): number {
  const n =
    typeof p.startingPrice === "number"
      ? p.startingPrice
      : typeof p.startingHourlyRate === "number"
        ? p.startingHourlyRate
        : Number.POSITIVE_INFINITY;
  return Number.isFinite(n) && n > 0 ? n : Number.POSITIVE_INFINITY;
}

function DirectoryHeroImage({
  photo,
  photographerId,
  samplePhoto,
}: {
  photo: string | undefined;
  photographerId: string;
  samplePhoto?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (samplePhoto) {
    return (
      <>
        <Image
          src={samplePhoto}
          alt="Sample photography for layout preview"
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] text-zinc-700">
          Sample photo
        </span>
      </>
    );
  }
  if (!photo || failed) {
    return (
      <div className="foto-photo-unavailable">
        <Camera size={28} strokeWidth={1} aria-hidden="true" />
        <span>{failed ? "Photo unavailable" : "No photo yet"}</span>
      </div>
    );
  }
  if (/^https?:\/\//i.test(photo)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote photographer URLs
      <img
        key={`${photographerId}-${photo}`}
        src={photo}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Image
      src={photo.startsWith("/") ? photo : `/${photo}`}
      alt=""
      fill
      className="object-cover"
      sizes="(max-width: 768px) 100vw, 33vw"
      onError={() => setFailed(true)}
    />
  );
}

export function PhotographersGrid({
  promoLabel,
  variant = "marketing",
}: {
  /** Shown when a referral/discount code is active (e.g. from Grad Drive link). */
  promoLabel?: string | null;
  /** `embedded`: tighter layout for dashboard shell */
  variant?: "marketing" | "embedded";
}) {
  const { rows: list, loading, error } = usePhotographersDirectoryState();
  const [samplePhotos, setSamplePhotos] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortMode>("featured");
  const [specialty, setSpecialty] = useState("");
  const [bookingPhotographer, setBookingPhotographer] =
    useState<DirectoryPhotographer | null>(null);
  const [detailPhotographer, setDetailPhotographer] =
    useState<DirectoryPhotographer | null>(null);
  const [selfFavoriteOpen, setSelfFavoriteOpen] = useState(false);
  const { user, userData } = useAuth();
  const { openLoginModal } = useLoginModal();
  const { toggle, isSaved } = useSavedPhotographerIds();
  const reviewStats = usePhotographerDirectoryReviewStats();

  const viewerForSelf = useMemo(
    () => ({
      uid: user?.uid,
      role: userData?.role,
      directoryId: userData?.photographer?.directoryId,
    }),
    [user?.uid, userData?.role, userData?.photographer?.directoryId],
  );

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const specialtyKey = specialty.trim().toLowerCase();
    let rows = list.filter((p) => {
      const focuses = parsePhotographyFocusesFromFirestore({
        photographyFocuses: p.photographyFocuses,
        photographyFocus: p.photographyFocus,
      });
      if (
        specialtyKey &&
        !focuses.some((f) => f.toLowerCase() === specialtyKey)
      ) {
        return false;
      }
      if (!qq) return true;
      const n = getPhotographerName(p).toLowerCase();
      const loc = formatLocation(p).toLowerCase();
      const focus = focuses.join(" ").toLowerCase();
      return n.includes(qq) || loc.includes(qq) || focus.includes(qq);
    });

    if (sort === "featured") return rows;

    rows = [...rows];
    rows.sort((a, b) => {
      if (sort === "rating") {
        const ra = reviewStats.get(a.id)?.average ?? -1;
        const rb = reviewStats.get(b.id)?.average ?? -1;
        if (rb !== ra) return rb - ra;
        const ca = reviewStats.get(a.id)?.count ?? 0;
        const cb = reviewStats.get(b.id)?.count ?? 0;
        return cb - ca;
      }
      if (sort === "name-asc" || sort === "name-desc") {
        const cmp = getPhotographerName(a).localeCompare(
          getPhotographerName(b),
          undefined,
          { sensitivity: "base" },
        );
        return sort === "name-asc" ? cmp : -cmp;
      }
      if (sort === "price-asc" || sort === "price-desc") {
        const cmp = startingPriceValue(a) - startingPriceValue(b);
        return sort === "price-asc" ? cmp : -cmp;
      }
      return 0;
    });
    return rows;
  }, [list, q, sort, specialty, reviewStats]);

  const tryToggleFavorite = (p: DirectoryPhotographer) => {
    if (!user) {
      openLoginModal();
      return;
    }
    if (isOwnDirectoryPhotographerListing(p, viewerForSelf)) {
      setSelfFavoriteOpen(true);
      return;
    }
    toggle(p.id);
  };

  const openBooking = (p: DirectoryPhotographer) => {
    if (!user) {
      openLoginModal();
      return;
    }
    setBookingPhotographer(p);
  };

  const embedded = variant === "embedded";
  return (
    <div
      className={`foto-directory mx-auto w-full max-w-[1500px] px-5 pb-12 sm:px-8 lg:px-12 ${embedded ? "pt-9" : "pt-12"}`}
    >
      <div className="foto-directory-heading">
        <h1>Photographers</h1>
        {process.env.NODE_ENV === "development" ? (
          <label className="foto-sample-toggle">
            <input
              type="checkbox"
              checked={samplePhotos}
              onChange={(e) => setSamplePhotos(e.target.checked)}
            />
            Sample photos <span>· local preview</span>
          </label>
        ) : null}
      </div>
      {promoLabel ? (
        <p className="mb-5 rounded-lg bg-lime-50 px-4 py-3 text-sm text-lime-900">
          {promoLabel}
        </p>
      ) : null}
      <div className="foto-directory-toolbar">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            placeholder="Search name or location"
            aria-label="Search photographers"
            className="w-full rounded-lg border border-zinc-200 bg-white py-3.5 pl-11 pr-4 text-sm text-zinc-900"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <label className="foto-select">
          <span>Specialty</span>
          <select
            aria-label="Filter by specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="">All specialties</option>
            {PHOTOGRAPHY_FOCUS_OPTIONS.filter((o) => o !== "Other").map(
              (opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ),
            )}
          </select>
        </label>
        <label className="foto-select">
          <span>Sort by</span>
          <select
            aria-label="Sort photographers"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
          >
            <option value="featured">Featured</option>
            <option value="rating">Top rated</option>
            <option value="name-asc">Name: A–Z</option>
            <option value="name-desc">Name: Z–A</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="foto-directory-results">
        <p role="status">
          {loading
            ? "Loading photographers…"
            : error
              ? "Directory unavailable"
              : `${filtered.length} photographer${filtered.length === 1 ? "" : "s"}${specialty ? ` · ${specialty}` : ""}`}
        </p>
        {q || specialty || sort !== "featured" ? (
          <button
            onClick={() => {
              setQ("");
              setSpecialty("");
              setSort("featured");
            }}
          >
            Reset filters
          </button>
        ) : null}
      </div>

      <div className={embedded ? "mt-4" : "mt-5"}>
        {loading ? (
          <div
            className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
            aria-label="Loading photographers"
          >
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="aspect-[4/5] rounded-lg bg-zinc-200/50 motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="py-16 text-center text-sm text-zinc-500">
            Couldn’t load photographers. Please refresh to try again.
          </p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center">
            <Search className="mx-auto mb-4 text-zinc-400" />
            <h2 className="text-lg font-medium text-zinc-900">
              No photographers found
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              Try another name, location, or specialty.
            </p>
            {q || specialty ? (
              <button
                className="foto-text-button mt-4"
                onClick={() => {
                  setQ("");
                  setSpecialty("");
                }}
              >
                Clear search and filters <ArrowUpRight size={16} />
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const photo =
                p.galleryImageUrls?.find((url) => url.trim()) ||
                directoryPhotographerHeroImageUrl(p);
              const canBook = !isOwnDirectoryPhotographerListing(
                p,
                viewerForSelf,
              );
              const badges = parsePhotographyFocusesFromFirestore({
                photographyFocuses: p.photographyFocuses,
                photographyFocus: p.photographyFocus,
              }).slice(0, 2);
              return (
                <article
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    const t = e.target as HTMLElement;
                    if (t.closest("button, a")) return;
                    setDetailPhotographer(p);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      const t = e.target as HTMLElement;
                      if (t.closest("button, a")) return;
                      e.preventDefault();
                      setDetailPhotographer(p);
                    }
                  }}
                  aria-label={`${getPhotographerName(p)} — open details`}
                  className="foto-directory-card group flex cursor-pointer flex-col"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-stone-100">
                    <button
                      type="button"
                      title={
                        isSaved(p.id)
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        tryToggleFavorite(p);
                      }}
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-zinc-900 ring-1 ring-zinc-900/10 transition-colors hover:bg-white hover:text-zinc-950"
                    >
                      <Bookmark
                        className={`h-4 w-4 transition-colors ${isSaved(p.id) ? "fill-zinc-900 text-zinc-900" : "text-zinc-700"}`}
                        strokeWidth={1.75}
                      />
                    </button>
                    <DirectoryHeroImage
                      key={photo || p.id}
                      photo={photo}
                      photographerId={p.id}
                      samplePhoto={
                        samplePhotos && process.env.NODE_ENV === "development"
                          ? `/fotomaticImages/${["fotomatic0.jpg", "fotomatic1.jpg", "fotomatic2.jpg", "photographer1.jpeg"][list.indexOf(p) % 4]}`
                          : undefined
                      }
                    />
                    {badges.length > 0 ? (
                      <div className="absolute bottom-3 left-3 z-10 flex max-w-[85%] flex-wrap gap-1.5">
                        {badges.map((b) => (
                          <span
                            key={b}
                            className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 pt-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-lg font-medium tracking-tight text-zinc-900">
                          {getPhotographerName(p)}
                        </h2>
                        <span className="shrink-0 rounded-full border border-zinc-200/80 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800">
                          {formatStartingRate(p)}
                        </span>
                      </div>
                      <p className="mt-1 flex items-start gap-1.5 text-sm text-zinc-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                        {formatLocation(p)}
                      </p>
                      {(() => {
                        const s = reviewStats.get(p.id);
                        if (!s || s.count < 1) return null;
                        return (
                          <p className="mt-1 flex items-center gap-2 text-xs text-zinc-600">
                            <StarRow value={s.average} size="sm" />
                            <span>
                              {s.average.toFixed(1)} · {s.count} review
                              {s.count === 1 ? "" : "s"}
                            </span>
                          </p>
                        );
                      })()}
                    </div>
                    <div
                      className="mt-auto flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setDetailPhotographer(p)}
                        className="text-xs font-medium text-zinc-600 hover:text-zinc-950"
                      >
                        View portfolio <span aria-hidden="true">↗</span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        {p.profileSlug ? (
                          <Link
                            href={publicPhotographerProfilePath(p.profileSlug)}
                            title="View profile"
                            aria-label={`View ${getPhotographerName(p)} profile`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900"
                          >
                            <Eye className="h-4 w-4" strokeWidth={1.75} />
                          </Link>
                        ) : null}
                        {canBook ? (
                          <button
                            type="button"
                            title="Request booking"
                            aria-label={`Request booking with ${getPhotographerName(p)}`}
                            onClick={() => openBooking(p)}
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#252c24] px-3 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#405237]"
                          >
                            <CalendarPlus
                              className="h-3.5 w-3.5"
                              strokeWidth={1.75}
                            />{" "}
                            Request booking
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <PhotographerPublicDetailModal
        photographer={detailPhotographer}
        open={detailPhotographer != null}
        onClose={() => setDetailPhotographer(null)}
        onRequestBooking={(p) => {
          setDetailPhotographer(null);
          openBooking(p);
        }}
        saved={detailPhotographer ? isSaved(detailPhotographer.id) : false}
        onToggleSave={() => {
          if (detailPhotographer) tryToggleFavorite(detailPhotographer);
        }}
        user={user}
        openLoginModal={() => openLoginModal()}
        canRequestBooking={
          detailPhotographer
            ? !isOwnDirectoryPhotographerListing(
                detailPhotographer,
                viewerForSelf,
              )
            : true
        }
      />

      <CannotFavoriteSelfDialog
        open={selfFavoriteOpen}
        onClose={() => setSelfFavoriteOpen(false)}
      />

      {bookingPhotographer && user ? (
        <BookingRequestModal
          photographer={bookingPhotographer}
          user={user}
          userData={userData}
          promoLabel={promoLabel}
          onClose={() => setBookingPhotographer(null)}
        />
      ) : null}
    </div>
  );
}
