import { notFound } from "next/navigation";
import { DashboardPreview } from "@/components/dashboard-preview";
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DashboardPreview role="photographer" />;
}
