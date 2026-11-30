import { useEffect, useState } from "react";

export default function ProfileCard({ user }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [user?.foto?.path]);

  const isActive = Number(user?.status_aktif) === 1;
  const initials = (user?.nama || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="profile-card" aria-label="Informasi profil pengguna">
      <div className="profile-banner" />

      <div className="profile-main">
        <div className="profile-identity">
          <div className="profile-avatar">
            {user?.foto?.path && !imageError ? (
              <img
                src={user.foto?.path}
                alt={`Foto profil ${user?.nama || "pengguna"}`}
                onError={() => setImageError(true)}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="profile-name-wrap">
            <h2 className="profile-name">
              {user?.nama || "Nama belum tersedia"}
            </h2>
            <p className="profile-email">
              {user?.email || "Email belum tersedia"}
            </p>
          </div>
        </div>

        <div className="profile-status-row">
          <span className={`profile-status ${isActive ? "" : "is-inactive"}`}>
            <span className="profile-status-dot" />
            {isActive ? "Akun Aktif" : "Akun Nonaktif"}
          </span>
        </div>

        <div className="profile-divider" />
        <h3 className="profile-div-title">Detail Pengguna</h3>

        <div className="profile-details">
          <div className="profile-detail">
            <span className="profile-detail-label">ID Pengguna</span>
            <span className="profile-detail-value">{user?.id ?? "-"}</span>
          </div>

          <div className="profile-detail">
            <span className="profile-detail-label">Nama Lengkap</span>
            <span className="profile-detail-value">{user?.nama || "-"}</span>
          </div>

          <div className="profile-detail">
            <span className="profile-detail-label">Alamat Email</span>
            <span className="profile-detail-value">{user?.email || "-"}</span>
          </div>

          <div className="profile-detail">
            <span className="profile-detail-label">Role</span>
            <span className="profile-detail-value">
              <span className="profile-role">{user?.role || "-"}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
