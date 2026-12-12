"use client";
import { useState } from "react";
import { Camera, Check, ArrowUpRight } from "lucide-react";
export type StudioProfile = {
  name: string;
  location: string;
  bio: string;
  photo: string;
  specialties: string[];
  portrait: string;
  wedding: string;
  editorial: string;
  instagram: string;
  website: string;
};
export const initialStudioProfile: StudioProfile = {
  name: "Alex Morgan",
  location: "Accra, Ghana",
  bio: "Honest portraits. Unscripted moments. I photograph people and the stories that bring them together.",
  photo: "/fotomaticImages/photographer1.jpeg",
  specialties: ["Portraits", "Weddings", "Editorial"],
  portrait: "300",
  wedding: "1200",
  editorial: "650",
  instagram: "alexmorgan.photo",
  website: "",
};
export function StudioProfileEditor({
  profile,
  onSave,
  onView,
}: {
  profile: StudioProfile;
  onSave: (profile: StudioProfile) => void;
  onView: () => void;
}) {
  const [draft, setDraft] = useState(profile);
  const [status, setStatus] = useState("");
  const change = (key: keyof StudioProfile, value: string) => {
    setDraft({ ...draft, [key]: value });
    setStatus("");
  };
  const pickPhoto = (file?: File) => {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setStatus("Choose a JPG, PNG or WebP under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((current) => ({ ...current, photo: String(reader.result) }));
      setStatus("");
    };
    reader.onerror = () =>
      setStatus("Couldn’t read that photo. Try another image.");
    reader.readAsDataURL(file);
  };
  return (
    <form
      className="sp-editor"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft);
        setStatus("Saved in this preview. Changes reset when you reload.");
      }}
    >
      <div className="sp-editor-main">
        <section className="sp-edit-section">
          <div className="sp-edit-title">
            <h2>The person behind the lens</h2>
            <span>01</span>
          </div>
          <div className="sp-photo-edit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draft.photo} alt="Profile photo preview" />
            <div>
              <label className="sp-photo-button">
                <Camera size={16} /> Change photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Choose profile photo"
                  onChange={(e) => pickPhoto(e.target.files?.[0])}
                />
              </label>
              <p>JPG, PNG or WebP · up to 5 MB</p>
            </div>
          </div>
          <div className="sp-fields">
            <label>
              Name
              <input
                required
                maxLength={80}
                value={draft.name}
                onChange={(e) => change("name", e.target.value)}
              />
            </label>
            <label>
              Based in
              <input
                required
                maxLength={100}
                value={draft.location}
                onChange={(e) => change("location", e.target.value)}
              />
            </label>
          </div>
          <label className="sp-bio">
            Bio
            <textarea
              rows={4}
              maxLength={500}
              value={draft.bio}
              onChange={(e) => change("bio", e.target.value)}
              placeholder="A little about you and your work."
            />
            <span>{draft.bio.length}/500</span>
          </label>
          <fieldset>
            <legend>Your focus</legend>
            <div className="sp-specialties">
              {[
                "Portraits",
                "Weddings",
                "Editorial",
                "Events",
                "Graduations",
                "Lifestyle",
              ].map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={draft.specialties.includes(item)}
                  onClick={() => {
                    setDraft({
                      ...draft,
                      specialties: draft.specialties.includes(item)
                        ? draft.specialties.filter((s) => s !== item)
                        : [...draft.specialties, item],
                    });
                    setStatus("");
                  }}
                >
                  {draft.specialties.includes(item) && <Check size={12} />}{" "}
                  {item}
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
            USD per session. Final quotes can vary.
          </p>
          <div className="sp-price-fields">
            {(
              [
                ["portrait", "Portrait"],
                ["wedding", "Wedding"],
                ["editorial", "Editorial"],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                {label}
                <div>
                  <span>$</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    aria-label={`${label} starting price`}
                    value={draft[key]}
                    onChange={(e) => change(key, e.target.value)}
                  />
                </div>
              </label>
            ))}
          </div>
        </section>
        <section className="sp-edit-section">
          <div className="sp-edit-title">
            <h2>Find you elsewhere</h2>
            <span>03</span>
          </div>
          <div className="sp-fields">
            <label>
              Instagram
              <input
                value={draft.instagram}
                maxLength={100}
                placeholder="Your handle"
                onChange={(e) => change("instagram", e.target.value)}
              />
            </label>
            <label>
              Website
              <input
                type="url"
                value={draft.website}
                placeholder="https://yoursite.com"
                onChange={(e) => change("website", e.target.value)}
              />
            </label>
          </div>
        </section>
        <div className="sp-save-bar">
          <p role="status">
            {status || "Demo editor · saved for this page session"}
          </p>
          <button className="dp-primary" type="submit">
            Save profile <Check size={16} />
          </button>
        </div>
      </div>
      <aside className="sp-profile-card">
        <span className="sp-preview-tag">LIVE PREVIEW</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={draft.photo} alt={`${draft.name} profile preview`} />
        <h2>{draft.name || "Your name"}</h2>
        <p className="sp-location">{draft.location || "Your location"}</p>
        <div className="sp-profile-tags">
          {draft.specialties.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <p className="sp-profile-bio">{draft.bio}</p>
        <div className="sp-profile-price">
          <span>Portraits from</span>
          <strong>${draft.portrait || "0"}</strong>
        </div>
        <button type="button" onClick={onView}>
          View saved portfolio <ArrowUpRight size={15} />
        </button>
      </aside>
    </form>
  );
}
