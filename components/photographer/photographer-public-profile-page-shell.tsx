"use client";

import { DashboardLayoutClient } from "@/components/dashboard/dashboard-layout-client";
import { PublicPhotographerProfileView } from "@/components/public-photographer-profile-view";

export function PhotographerPublicProfilePageShell({
  slug,
  directoryId,
}: {
  slug?: string;
  directoryId?: string;
}) {
  return (
    <DashboardLayoutClient allowGuest skipRoleRedirect embedPublicProfile>
      <PublicPhotographerProfileView
        key={slug || directoryId}
        handle={slug}
        directoryId={directoryId}
      />
    </DashboardLayoutClient>
  );
}
