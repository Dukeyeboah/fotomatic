"use client";
import { ProfileSettingsForm } from "@/components/profile-settings-form";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
export default function Page() {
  const { user, userData, refreshUserData } = useAuth();
  if (!user || !userData) return <p className="dp-empty">Loading account…</p>;
  return (
    <div className="live-profile-layout">
      <div className="dp-heading">
        <h1>Account & privacy.</h1>
        <Link href="/photographer/profile/edit">Back to profile</Link>
      </div>
      <ProfileSettingsForm
        user={user}
        userData={userData}
        onSaved={refreshUserData}
        showMediaUploads
      />
    </div>
  );
}
