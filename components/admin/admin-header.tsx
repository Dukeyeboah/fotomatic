"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { NotificationBell } from "@/components/notification-bell";
import { AdminAccountMenu } from "@/components/admin/admin-account-menu";
export function AdminHeader() {
  const path = usePathname();
  const section = path.split("/")[2];
  const title =
    section === "inbox"
      ? "Applications"
      : section
        ? section.charAt(0).toUpperCase() + section.slice(1)
        : "Overview";
  return (
    <header className="foto-admin-header">
      <div>
        <span>Admin</span>
        <span className="foto-header-divider">/</span>
        <strong>{title}</strong>
      </div>
      <div>
        <Link href="/photographers" className="foto-admin-view-site">
          View site <ArrowUpRight size={14} />
        </Link>
        <NotificationBell />
        <AdminAccountMenu />
      </div>
    </header>
  );
}
