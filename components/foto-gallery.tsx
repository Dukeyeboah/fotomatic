"use client";

import { useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";

export const SAMPLE_GALLERY = [
  "fotomatic0.jpg",
  "fotomatic1.jpg",
  "fotomatic2.jpg",
  "photographer1.jpeg",
].map((file) => `/fotomaticImages/${file}`);

export function FotoPhoto({
  src,
  alt,
  className = "",
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src)
    return (
      <div
        className={`foto-photo-unavailable ${className}`}
        role="img"
        aria-label={src ? "Photo unavailable" : "No photo yet"}
      >
        <Camera size={26} strokeWidth={1} aria-hidden="true" />
        <span>{src ? "Photo unavailable" : "No photo yet"}</span>
      </div>
    );
  // Uploaded URLs are served directly; preserve each photographer's original media.
  return (
    // eslint-disable-next-line @next/next/no-img-element -- photographer-hosted media with failure handling
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      draggable={false}
      onError={() => setFailedSrc(src)}
    />
  );
}

export function FotoGallery({
  images,
  name,
  compact = false,
  sample = false,
  onOpen,
}: {
  images: string[];
  name: string;
  compact?: boolean;
  sample?: boolean;
  onOpen?: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const [index, setIndex] = useState(0);
  const slides = images.length ? images : [""];
  const go = (next: number) => {
    const node = track.current;
    if (!node) return;
    const target = Math.max(0, Math.min(next, slides.length - 1));
    node.scrollTo({
      left: target * node.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };
  return (
    <div className={`foto-gallery ${compact ? "foto-gallery-compact" : ""}`}>
      <div
        ref={track}
        className="foto-gallery-track"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${name} photos`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            go(index + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onScroll={(e) => {
          const node = e.currentTarget;
          setIndex(Math.round(node.scrollLeft / Math.max(1, node.clientWidth)));
        }}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={(e) => {
          if (
            onOpen &&
            Math.abs(e.clientX - start.current.x) < 8 &&
            Math.abs(e.clientY - start.current.y) < 8
          )
            onOpen();
        }}
      >
        {slides.map((src, n) => (
          <div
            className="foto-gallery-slide"
            key={`${src}-${n}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${n + 1} of ${slides.length}`}
          >
            <FotoPhoto
              src={src}
              alt={
                sample ? `Sample photo ${n + 1}` : `${name} — photo ${n + 1}`
              }
            />
          </div>
        ))}
      </div>
      {sample ? (
        <span className="foto-gallery-sample">Sample photos</span>
      ) : null}
      {slides.length > 1 ? (
        <>
          <span className="foto-gallery-counter" aria-live="polite">
            {index + 1} / {slides.length}
          </span>
          <button
            className="foto-gallery-prev"
            aria-label={`Previous photo of ${name}`}
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            <ChevronLeft size={19} />
          </button>
          <button
            className="foto-gallery-next"
            aria-label={`Next photo of ${name}`}
            onClick={() => go(index + 1)}
            disabled={index === slides.length - 1}
          >
            <ChevronRight size={19} />
          </button>
        </>
      ) : null}
      {!compact && slides.length > 1 ? (
        <div className="foto-gallery-thumbs" aria-label="Choose photo">
          {slides.map((src, n) => (
            <button
              key={`${src}-${n}`}
              aria-label={`Show photo ${n + 1}`}
              aria-pressed={index === n}
              onClick={() => go(n)}
            >
              <FotoPhoto src={src} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
