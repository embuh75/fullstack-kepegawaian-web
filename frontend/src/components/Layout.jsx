import { useEffect, useState, React } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useRipple from "../hooks/useRipple";
import Avatar from "./ui/Avatar";
import ConfirmDialog from "./ui/ConfirmDialog";
import logoSma from "../assets/logo-sma.png";
import {
  IconHome,
  IconBriefcase,
  IconBook,
  IconUsers,
  IconLogout,
  IconMenu,
  IconX,
} from "./icons";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: IconHome },
  { to: "/pegawai", label: "Data Pegawai", icon: IconUsers },
  { to: "/jabatan", label: "Jabatan", icon: IconBriefcase },
  { to: "/mapel", label: "Mata Pelajaran", icon: IconBook },
  { to: "/pengguna", label: "Manajemen Pengguna", icon: IconUsers },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [menuRipples, addMenuRipple] = useRipple();
  const [profileRiples, addProfileRiple] = useRipple();

  // tutup drawer otomatis setiap pindah halaman
  // oxlint-disable-next-line react/set-state-in-effect react/exhaustive-effect-dependencies
  useEffect(() => setMobileOpen(false), [location.pathname]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const activeLabel =
    NAV_ITEMS.find((n) => location.pathname.startsWith(n.to))?.label ??
    "Profile";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar - desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <SidebarContent user={user} onLogout={() => setConfirmLogout(true)} />
      </aside>

      {/* Sidebar - mobile drawer (selalu ada, digeser masuk/keluar) */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}
      >
        <div
          className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={`fixed inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex justify-end p-3">
            <button
              className="pressable rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu"
            >
              <IconX size={20} />
            </button>
          </div>
          <SidebarContent
            user={user}
            onLogout={() => {
              setMobileOpen(false);
              setConfirmLogout(true);
            }}
            onNavigate={() => setMobileOpen(false)}
          />
        </aside>
      </div>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="pressable rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              onPointerDown={addMenuRipple}
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
            >
              <IconMenu size={20} className="relative" />
              {menuRipples}
            </button>
            <div key={location.pathname} className="animate-pop-in">
              <h1 className="text-lg font-bold text-slate-800">
                {activeLabel}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Sistem Informasi Kepegawaian SMA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onPointerDown={addProfileRiple}
              onClick={() => navigate("/profile")}
              className="pressable flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-slate-700">
                  {user?.nama}
                </p>
                <p className="text-xs capitalize leading-tight text-emerald-500">
                  {user?.role}
                </p>
              </div>
              <Avatar name={user?.nama} src={user?.foto?.path} size={38} />
              {profileRiples}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* key = path, supaya animasi masuk jalan setiap pindah halaman */}
          <div
            key={location.pathname}
            className="mx-auto max-w-7xl animate-page-in"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Keluar dari akun?"
        description="Anda perlu login kembali untuk mengakses sistem kepegawaian."
        confirmLabel="Ya, keluar"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}

function NavItem({ to, label, icon: Icon, onNavigate }) {
  const [ripples, addRipple] = useRipple();

  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      onPointerDown={addRipple}
      className={({ isActive }) =>
        `pressable group z-10 flex h-10 items-center gap-3 rounded-lg px-3.5 text-sm font-semibold ${
          isActive
            ? "text-brand-700"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            className={`relative transition-transform duration-300 ${
              isActive
                ? "scale-110 text-brand-600"
                : "text-slate-400 group-hover:text-slate-500"
            }`}
          />
          <span className="relative">{label}</span>
          {ripples}
        </>
      )}
    </NavLink>
  );
}

function SidebarContent({ user, onLogout, onNavigate }) {
  const location = useLocation();
  const activeIndex = NAV_ITEMS.findIndex((n) =>
    location.pathname.startsWith(n.to),
  );
  const navigate = useNavigate();
  const [logoutRipples, addLogoutRipple] = useRipple();
  const [profileRiples, addProfileRiple] = useRipple();

  return (
    <>
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <img
          src={logoSma}
          alt="Logo SMA Muhammadiyah Sokaraja"
          className="h-10 w-10 shrink-0 object-contain"
        />
        <div className="min-w-0">
          <div className="pb-1">
            <p className="truncate text-sm font-extrabold leading-tight text-slate-800">
              SMA Muhammadiyah
            </p>
            <p className="truncate text-sm font-extrabold leading-tight text-slate-800">
              Sokaraja
            </p>
          </div>
          <p className="truncate text-xs text-slate-400">
            SIM &middot; Kepegawaian
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="relative flex flex-col gap-1">
          {/* penanda menu aktif yang meluncur halus.
              Jarak dihitung dalam rem (h-10 = 2.5rem + gap-1 = 0.25rem)
              supaya tetap pas walau ukuran font / zoom browser berubah. */}
          {activeIndex >= 0 && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-10 rounded-lg bg-brand-50 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{
                transform: `translateY(calc(${activeIndex} * 2.75rem))`,
              }}
            >
              <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-600" />
            </span>
          )}

          {NAV_ITEMS.filter((item) => {
            if (item.to === "/pengguna") {
              return user?.role === "admin";
            }

            return true;
          }).map((item) => (
            <NavItem key={item.to} {...item} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
          <button
            onPointerDown={addProfileRiple}
            onClick={() => navigate("/profile")}
            className="text-left pressable flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            <Avatar name={user?.nama} src={user?.foto?.path} size={36} />
            <div className="min-w-0">
              <p className="truncate text-md font-semibold text-slate-700">
                {user?.nama}
              </p>
              <p className="truncate text-xs py-0.5 text-blue-500">
                {user?.email}
              </p>
              <p className="truncate text-xs capitalize text-emerald-500">
                {user?.role}
              </p>
            </div>
            {profileRiples}
          </button>
        </div>
        <button
          onClick={onLogout}
          onPointerDown={addLogoutRipple}
          className="pressable flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <IconLogout size={18} className="relative" />
          <span className="relative">Keluar</span>
          {logoutRipples}
        </button>
      </div>
    </>
  );
}
