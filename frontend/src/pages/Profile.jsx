import React from "react";
import { useAuth } from "../context/AuthContext";
import ProfileCard from "../components/ui/Profile/ProfileCard";
import UserUpdateForm from "../components/ui/Profile/UserUpdateForm";

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section>
        <ProfileCard user={user} />
      </section>
      <section>
        <UserUpdateForm user={user} />
      </section>
    </div>
  );
}
