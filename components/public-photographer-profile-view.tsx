"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { doc, getDoc } from "firebase/firestore";
import {
  ArrowLeft,
  Bookmark,
  Camera,
  Copy,
  MapPin,
  CalendarPlus,
  Loader2,
} from "lucide-react";
import { db } from "@/lib/firebase/config";
import { fetchPhotographerByProfileSlug } from "@/lib/firebase/photographer-by-slug";
import {
  firestoreDocToDirectory,
  DIRECTORY_GALLERY_MAX,
  type DirectoryPhotographer,
} from "@/lib/photographers-directory";
import { photographerProfileHref } from "@/lib/public-profile-url";
import {
  normalizePublicProfileSlug,
  isReservedProfileSlug,
  isValidPublicProfileSlug,
} from "@/lib/public-profile-slug";
import { useAuth } from "@/contexts/AuthContext";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { useFotoBrowse } from "@/contexts/FotoBrowseContext";
import { useSavedPhotographerIds } from "@/lib/hooks/use-saved-photographer-ids";
import { isOwnDirectoryPhotographerListing } from "@/lib/directory-photographer-self";
import {
  isEmailShownOnPublicProfile,
  isPhoneShownOnPublicProfile,
} from "@/lib/public-profile-contact";
import { parsePhotographyFocusesFromFirestore } from "@/lib/photography-focus";
import {
  formatDirectoryStartingPrice,
  priceForPhotographyFocus,
  notesForPhotographyFocus,
} from "@/lib/photographer-pricing";
import {
  FotoGallery,
  FotoPhoto,
  SAMPLE_GALLERY,
} from "@/components/foto-gallery";
import { PhotographerReviewsPanel } from "@/components/photographer-reviews-panel";
import { PhotographerSocialIconButtons } from "@/components/photographer-social-icon-buttons";
import { BookingRequestModal } from "@/components/booking-request-modal";

type Props = {
  handle?: string;
  directoryId?: string;
  photographer?: DirectoryPhotographer | null;
  headerActions?: ReactNode;
  toolbarLeft?: ReactNode;
  bannerOverlay?: ReactNode;
  hideBackLink?: boolean;
  hideBookingCta?: boolean;
  hideShare?: boolean;
  compactChrome?: boolean;
};

export function PublicPhotographerProfileView({
  handle,
  directoryId,
  photographer: supplied,
  headerActions,
  toolbarLeft,
  bannerOverlay,
  hideBackLink = false,
  hideBookingCta = false,
  hideShare = false,
}: Props) {
  const pathname = usePathname();
  const { user, userData } = useAuth();
  const { openLoginModal } = useLoginModal();
  const { samplePhotos, setSamplePhotos } = useFotoBrowse();
  const { isSaved, toggle } = useSavedPhotographerIds();
  const [fetched, setFetched] = useState<DirectoryPhotographer | null>();
  const [fetchError, setFetchError] = useState(false);
  const [booking, setBooking] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  useEffect(() => {
    if (supplied !== undefined) return;
    let cancelled = false;
    async function load() {
      try {
        let row: DirectoryPhotographer | null = null;
        if (directoryId && !directoryId.startsWith("__fotomatic_")) {
          const snap = await getDoc(doc(db, "photographers", directoryId));
          if (snap.exists())
            row = firestoreDocToDirectory(snap.id, snap.data());
        } else if (!directoryId) {
          const slug = normalizePublicProfileSlug(handle ?? "");
          if (
            slug &&
            !isReservedProfileSlug(slug) &&
            isValidPublicProfileSlug(slug)
          )
            row = await fetchPhotographerByProfileSlug(slug);
        }
        if (!cancelled) setFetched(row);
      } catch {
        if (!cancelled) {
          setFetchError(true);
          setFetched(null);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [handle, directoryId, supplied]);
  const p = supplied !== undefined ? supplied : fetched;
  if (p === undefined)
    return (
      <div className="foto-profile-loading" role="status">
        <Loader2 className="animate-spin" size={25} />
        <span>Loading portfolio…</span>
      </div>
    );
  if (!p)
    return (
      <div className="foto-profile-loading">
        <Camera size={28} />
        <h1>
          {fetchError ? "Couldn’t load this profile" : "Profile not found"}
        </h1>
        <Link href="/photographers" className="foto-text-button">
          Back to photographers
        </Link>
      </div>
    );
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ");
  const location = [p.city, p.state, p.country].filter(Boolean).join(", ");
  const self = isOwnDirectoryPhotographerListing(p, {
    uid: user?.uid,
    role: userData?.role,
    directoryId: userData?.photographer?.directoryId,
  });
  const sample = process.env.NODE_ENV === "development" && samplePhotos;
  const actual = [
    ...new Set(
      (p.galleryImageUrls?.length
        ? p.galleryImageUrls
        : [p.photoUrl, p.bannerImageUrl]
      ).filter((src): src is string => Boolean(src?.trim())),
    ),
  ].slice(0, DIRECTORY_GALLERY_MAX);
  const images = sample ? SAMPLE_GALLERY : actual;
  const focuses = parsePhotographyFocusesFromFirestore(p);
  const requestBooking = () => {
    if (!user) {
      openLoginModal({
        redirectTo: pathname,
        introTitle: "Book your shoot",
        introMessage: "Log in to send a booking request.",
      });
      return;
    }
    setBooking(true);
  };
  const save = () => {
    if (!user) {
      openLoginModal({ redirectTo: pathname });
      return;
    }
    if (!self) toggle(p.id);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${photographerProfileHref(p)}`,
      );
      setShareStatus("Link copied");
    } catch {
      setShareStatus("Couldn’t copy link");
    }
  };
  return (
    <div className="foto-profile">
      <div className="foto-profile-toolbar">
        {!hideBackLink ? (
          <Link
            href={
              userData?.role === "photographer"
                ? "/photographer"
                : "/photographers"
            }
            className="foto-icon-button"
            aria-label="Back to photographers"
          >
            <ArrowLeft size={21} />
          </Link>
        ) : (
          toolbarLeft
        )}
        <span className="foto-profile-handle">
          {p.profileSlug ? `@${p.profileSlug}` : "Portfolio"}
        </span>
        <div className="foto-profile-tools">
          {headerActions}
          {bannerOverlay}
          {!hideShare ? (
            <button
              onClick={copyLink}
              className="foto-icon-button"
              aria-label="Copy profile link"
            >
              <Copy size={18} />
            </button>
          ) : null}
        </div>
        <span className="sr-only" role="status">
          {shareStatus}
        </span>
      </div>
      <header className="foto-profile-identity">
        <div className="foto-profile-avatar">
          <FotoPhoto src={p.photoUrl} alt={name} />
        </div>
        <div className="foto-profile-name">
          <h1>{name}</h1>
          {location ? (
            <p>
              <MapPin size={13} />
              {location}
            </p>
          ) : null}
          <div className="foto-profile-specialties">
            {focuses.slice(0, 3).map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        </div>
        <div className="foto-profile-actions">
          {!self ? (
            <button
              className="foto-icon-button foto-save-button"
              aria-label={
                isSaved(p.id) ? "Unsave photographer" : "Save photographer"
              }
              aria-pressed={isSaved(p.id)}
              onClick={save}
            >
              <Bookmark
                size={20}
                fill={isSaved(p.id) ? "currentColor" : "none"}
              />
            </button>
          ) : null}
          {!hideBookingCta && !self ? (
            <button className="foto-button" onClick={requestBooking}>
              <CalendarPlus size={17} />
              Book a shoot
            </button>
          ) : null}
        </div>
      </header>
      <div className="foto-portfolio-label">
        <h2>
          Portfolio{" "}
          <span>
            {images.length} photos{sample ? " · sample" : ""}
          </span>
        </h2>
        {process.env.NODE_ENV === "development" ? (
          <label
            className="foto-sample-toggle foto-checkbox-only"
            title="Sample photos (local preview)"
          >
            <input
              type="checkbox"
              checked={samplePhotos}
              onChange={(e) => setSamplePhotos(e.target.checked)}
            />
            <span className="sr-only">Sample photos</span>
          </label>
        ) : null}
      </div>
      <div className="foto-profile-work foto-profile-unified">
        <section aria-label="Portfolio photos">
          <FotoGallery
            key={`${p.id}-${sample}`}
            images={images}
            name={name}
            sample={sample}
          />
        </section>
        <aside
          className="foto-profile-details"
          aria-label="About, pricing and reviews"
        >
          <section className="foto-detail-section">
            <h2>Behind the lens</h2>
            {p.bio ? <p className="foto-bio-text">{p.bio}</p> : null}
            <PhotographerSocialIconButtons
              instagram={p.instagram}
              website={p.website}
              twitter={p.twitter}
              facebook={p.facebook}
              portfolioLinks={p.portfolioLinks}
            />
            {p.serviceArea ||
            p.openToOtherAreas ||
            p.interests ||
            isPhoneShownOnPublicProfile(p) ||
            isEmailShownOnPublicProfile(p) ? (
              <details className="foto-extra-details">
                <summary>
                  More details <span aria-hidden="true">+</span>
                </summary>
                <div>
                  {p.serviceArea ? <p>{p.serviceArea}</p> : null}
                  {p.openToOtherAreas ? <p>Available to travel.</p> : null}
                  {p.interests ? <p>{p.interests}</p> : null}
                  {isPhoneShownOnPublicProfile(p) && p.phone ? (
                    <a href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a>
                  ) : null}
                  {isEmailShownOnPublicProfile(p) && p.email ? (
                    <a href={`mailto:${p.email}`}>{p.email}</a>
                  ) : null}
                </div>
              </details>
            ) : null}
          </section>
          <section
            className="foto-detail-section foto-session-pricing"
            aria-label="Session pricing"
          >
            <div className="foto-detail-heading">
              <h2>Sessions</h2>
              <span>Starting prices</span>
            </div>
            {focuses.length ? (
              <dl>
                {focuses.map((focus) => {
                  const price = priceForPhotographyFocus(p, focus);
                  const notes = notesForPhotographyFocus(p, focus);
                  return (
                    <div key={focus}>
                      <dt>{focus}</dt>
                      <dd>
                        {price != null
                          ? `$${price.toLocaleString()}`
                          : formatDirectoryStartingPrice(p).replace(
                              /^From\s/i,
                              "",
                            )}
                      </dd>
                      {notes ? <p>{notes}</p> : null}
                    </div>
                  );
                })}
              </dl>
            ) : (
              <div className="foto-session-default">
                <span>Photoshoot</span>
                <strong>{formatDirectoryStartingPrice(p)}</strong>
              </div>
            )}
            {p.pricingNotes?.trim() ? (
              <details className="foto-extra-details">
                <summary>
                  Pricing details <span aria-hidden="true">+</span>
                </summary>
                <p>{p.pricingNotes}</p>
              </details>
            ) : null}
            {!hideBookingCta && !self ? (
              <button
                className="foto-button foto-session-book"
                onClick={requestBooking}
              >
                Book a shoot <CalendarPlus size={16} />
              </button>
            ) : null}
          </section>
          <section
            className="foto-detail-section foto-sidebar-reviews"
            aria-label="Client reviews"
          >
            <PhotographerReviewsPanel
              photographerDirectoryId={p.id}
              photographerDisplayName={name}
              viewer={user}
              viewerDisplayName={
                userData?.displayName || userData?.username || null
              }
              isSelf={self}
              onNeedLogin={() => openLoginModal({ redirectTo: pathname })}
              compact
              embedded
            />
          </section>
        </aside>
      </div>
      {booking && user ? (
        <BookingRequestModal
          photographer={p}
          user={user}
          userData={userData}
          onClose={() => setBooking(false)}
        />
      ) : null}
    </div>
  );
}
