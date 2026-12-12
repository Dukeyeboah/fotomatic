"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Camera, Check, Loader2, X, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import type { UserData } from "@/lib/firebase/user-profile";
import { saveStudioProfile } from "@/lib/firebase/save-studio-profile";
import {
  uploadPhotographerMedia,
  uploadPhotographerGalleryImage,
} from "@/lib/firebase/upload";
import {
  PHOTOGRAPHY_FOCUS_OPTIONS,
  parsePhotographyFocusesFromFirestore,
} from "@/lib/photography-focus";
import { photographerProfileHref } from "@/lib/public-profile-url";
import { FotoPhoto } from "@/components/foto-gallery";
import { ImageUploadField } from "@/components/image-upload-field";

export function LiveStudioProfileEditor({
  data,
  uid,
}: {
  data: UserData;
  uid: string;
}) {
  const ph = data.photographer ?? {};
  const { refreshUserData } = useAuth();
  const [name, setName] = useState(data.displayName ?? "");
  const [bio, setBio] = useState(ph.bio ?? "");
  const [city, setCity] = useState(ph.city ?? data.city ?? "");
  const [state, setState] = useState(ph.state ?? data.state ?? "");
  const [country, setCountry] = useState(ph.country ?? data.country ?? "");
  const [focuses, setFocuses] = useState(
    parsePhotographyFocusesFromFirestore(ph),
  );
  const [price, setPrice] = useState(
    String(ph.startingPrice ?? ph.hourlyRate ?? 150),
  );
  const [pricing, setPricing] = useState(ph.eventPricing ?? []);
  const [notes, setNotes] = useState(ph.pricingNotes ?? "");
  const [instagram, setInstagram] = useState(ph.instagram ?? "");
  const [website, setWebsite] = useState(ph.website ?? "");
  const [photo, setPhoto] = useState(ph.profileImageUrl ?? data.photoURL ?? "");
  const [banner, setBanner] = useState(ph.bannerImageUrl ?? "");
  const [gallery, setGallery] = useState(ph.galleryImageUrls ?? []);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);
  const publicHref = photographerProfileHref({
    id: ph.directoryId || `p-${uid}`,
    profileSlug: data.username || undefined,
  });
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const mark = () => {
    setDirty(true);
    setStatus("");
    setError("");
  };
  const upload = async (
    kind: "profile" | "banner" | "gallery",
    files: FileList | null,
  ) => {
    if (!files?.length) return;
    setError("");
    setUploading(kind);
    try {
      if (kind === "gallery") {
        if (gallery.length + files.length > 20)
          throw new Error("Your portfolio can contain up to 20 images.");
        for (const file of Array.from(files)) {
          const url = await uploadPhotographerGalleryImage(uid, file);
          if (!url) throw new Error("Image upload failed.");
          setGallery((current) => [...current, url]);
          setDirty(true);
        }
      } else {
        const url = await uploadPhotographerMedia(uid, kind, files[0]);
        if (!url) throw new Error("Image upload failed.");
        if (kind === "profile") setPhoto(url);
        else setBanner(url);
        setDirty(true);
      }
      setStatus("Photos uploaded. Save profile to publish your changes.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not upload. Please retry.",
      );
    } finally {
      setUploading(null);
    }
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await saveStudioProfile(uid, {
        displayName: name,
        photographer: {
          bio: bio.trim(),
          city: city.trim(),
          state: state.trim(),
          country: country.trim(),
          photographyFocuses: focuses,
          startingPrice: Number(price),
          eventPricing: pricing.filter((p) => focuses.includes(p.focus)),
          pricingNotes: notes.trim(),
          instagram: instagram.trim(),
          website: website.trim(),
          profileImageUrl: photo,
          bannerImageUrl: banner,
          galleryImageUrls: gallery,
        },
      });
      setDirty(false);
      await refreshUserData();
      setStatus("Saved. Your public profile is up to date.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save your profile. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="live-profile-layout">
      <div className="dp-heading">
        <div>
          <p>YOUR WORK. YOUR STORY.</p>
          <h1>Edit profile.</h1>
        </div>
        <Link className="dp-primary" href={publicHref}>
          View public profile <ArrowUpRight size={15} />
        </Link>
      </div>
      <form className="sp-editor" onSubmit={save} onChange={mark}>
        <fieldset className="sp-editor-main" disabled={busy || !!uploading}>
          <section className="sp-edit-section">
            <div className="sp-edit-title">
              <h2>The person behind the lens</h2>
              <span>01</span>
            </div>
            <div className="sp-photo-edit">
              <div className="live-avatar-preview">
                <FotoPhoto src={photo} alt="Your profile photo" />
              </div>
              <ImageUploadField
                label="Profile photo"
                captureFacing="user"
                uploading={uploading === "profile"}
                onPick={(files) => upload("profile", files)}
              />
            </div>
            <div className="sp-fields">
              <label>
                Name
                <input
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                City
                <input
                  maxLength={100}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <label>
                State / region
                <input
                  maxLength={100}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </label>
              <label>
                Country
                <input
                  maxLength={100}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </label>
            </div>
            <label className="sp-bio">
              Bio
              <textarea
                rows={4}
                maxLength={2000}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </label>
            <fieldset>
              <legend>Your focus</legend>
              <div className="sp-specialties">
                {Array.from(
                  new Set([...PHOTOGRAPHY_FOCUS_OPTIONS, ...focuses]),
                ).map((f) => (
                  <button
                    type="button"
                    key={f}
                    aria-pressed={focuses.includes(f)}
                    onClick={() => {
                      mark();
                      setFocuses(
                        focuses.includes(f)
                          ? focuses.filter((x) => x !== f)
                          : [...focuses, f],
                      );
                    }}
                  >
                    {focuses.includes(f) && <Check size={12} />} {f}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>
          <section className="sp-edit-section">
            <div className="sp-edit-title">
              <h2>Starting prices</h2>
              <span>02</span>
            </div>
            <p className="sp-field-hint">
              USD per session. Add specialty prices where they differ.
            </p>
            <div className="sp-price-fields">
              <label>
                Default price
                <div>
                  <span>$</span>
                  <input
                    required
                    type="number"
                    min={1}
                    max={9999}
                    step={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </label>
              {focuses.map((f) => {
                const row = pricing.find((p) => p.focus === f);
                return (
                  <label key={f}>
                    {f}
                    <div>
                      <span>$</span>
                      <input
                        aria-label={`${f} starting price`}
                        type="number"
                        min={1}
                        max={9999}
                        step={1}
                        placeholder={price}
                        value={row?.startingPrice ?? ""}
                        onChange={(e) =>
                          setPricing(
                            e.target.value
                              ? [
                                  ...pricing.filter((p) => p.focus !== f),
                                  {
                                    focus: f,
                                    startingPrice: Number(e.target.value),
                                    ...(row?.notes ? { notes: row.notes } : {}),
                                  },
                                ]
                              : pricing.filter((p) => p.focus !== f),
                          )
                        }
                      />
                    </div>
                  </label>
                );
              })}
            </div>
            <label className="sp-bio">
              Pricing notes
              <textarea
                rows={3}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
          </section>
          <section className="sp-edit-section">
            <div className="sp-edit-title">
              <h2>Your portfolio</h2>
              <span>03</span>
            </div>
            {banner && (
              <div className="live-banner-preview">
                <FotoPhoto src={banner} alt="Profile cover" />
              </div>
            )}
            <ImageUploadField
              label="Cover image"
              uploading={uploading === "banner"}
              onPick={(files) => upload("banner", files)}
            />
            <div className="live-gallery-editor">
              {gallery.map((url, i) => (
                <div key={`${url}-${i}`}>
                  <FotoPhoto src={url} alt={`Portfolio photo ${i + 1}`} />
                  <button
                    type="button"
                    aria-label={`Remove portfolio photo ${i + 1}`}
                    onClick={() => {
                      mark();
                      setGallery(gallery.filter((_, index) => index !== i));
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
            <ImageUploadField
              label={`Portfolio photos · ${gallery.length}/20`}
              multiple
              uploading={uploading === "gallery"}
              onPick={(files) => upload("gallery", files)}
            />
          </section>
          <section className="sp-edit-section">
            <div className="sp-edit-title">
              <h2>Find you elsewhere</h2>
              <span>04</span>
            </div>
            <div className="sp-fields">
              <label>
                Instagram
                <input
                  value={instagram}
                  maxLength={200}
                  onChange={(e) => setInstagram(e.target.value)}
                />
              </label>
              <label>
                Website
                <input
                  type="url"
                  placeholder="https://yoursite.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>
            <p className="sp-field-hint">
              <Link href="/photographer/profile/details">
                Account, username & contact privacy <ArrowUpRight size={12} />
              </Link>
            </p>
          </section>
          {error && (
            <p className="live-error" role="alert">
              {error}
            </p>
          )}
          <div className="sp-save-bar">
            <p role="status">
              {uploading
                ? "Uploading…"
                : status || (dirty ? "Unsaved changes" : "Your public profile")}
            </p>
            <button
              type="submit"
              className="dp-primary"
              disabled={busy || !!uploading}
            >
              {busy ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={16} />
              )}{" "}
              {busy ? "Saving…" : "Save profile"}
            </button>
          </div>
        </fieldset>
        <aside className="sp-profile-card">
          <span className="sp-preview-tag">LIVE PREVIEW</span>
          {photo ? (
            <FotoPhoto src={photo} alt={name || "Profile photo"} />
          ) : (
            <div className="live-profile-card-placeholder">
              <Camera size={34} />
            </div>
          )}
          <h2>{name || "Your name"}</h2>
          <p className="sp-location">
            {[city, country].filter(Boolean).join(", ")}
          </p>
          <div className="sp-profile-tags">
            {focuses.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
          <p className="sp-profile-bio">{bio}</p>
          <div className="sp-profile-price">
            <span>Sessions from</span>
            <strong>${price || "—"}</strong>
          </div>
          <Link href={publicHref}>
            View public profile <ArrowUpRight size={14} />
          </Link>
        </aside>
      </form>
    </div>
  );
}
