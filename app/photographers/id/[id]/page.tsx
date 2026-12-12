import { PhotographerPublicProfilePageShell } from "@/components/photographer/photographer-public-profile-page-shell";

export default async function PhotographerByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PhotographerPublicProfilePageShell directoryId={id} />;
}
