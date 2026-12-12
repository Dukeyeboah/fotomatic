"use client";
import { useAuth } from "@/contexts/AuthContext";
import { LiveStudioProfileEditor } from "@/components/live-studio-profile-editor";
export default function Page() {
  const { user, userData, loading, refreshUserData } = useAuth();
  if (loading) return <p className="dp-empty">Loading profile…</p>;
  if (!user || !userData)
    return (
      <div className="dp-empty">
        <p>Could not load your profile.</p>
        <button onClick={() => void refreshUserData()}>Retry</button>
      </div>
    );
  return (
    <LiveStudioProfileEditor key={user.uid} data={userData} uid={user.uid} />
  );
}
