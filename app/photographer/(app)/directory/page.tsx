import { Suspense } from "react";
import { PhotographersGridClient } from "@/components/photographers-page-client";
export default function Page() {
  return (
    <Suspense fallback={<p className="dp-empty">Loading photographers…</p>}>
      <PhotographersGridClient variant="embedded" />
    </Suspense>
  );
}
