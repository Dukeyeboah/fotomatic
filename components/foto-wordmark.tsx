import { Aperture } from "lucide-react";

export function FotoWordmark() {
  return (
    <span className="foto-wordmark">
      <Aperture size={27} strokeWidth={1.6} aria-hidden="true" />
      fotomatic<span className="foto-brand-dot">.</span>
    </span>
  );
}
