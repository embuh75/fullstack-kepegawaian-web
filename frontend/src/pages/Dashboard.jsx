import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPegawaiList } from "../services/pegawaiService";
import { getAllJabatan } from "../services/jabatanService";
import { getAllMapel } from "../services/mapelService";
import useRipple from "../hooks/useRipple";
import Avatar from "../components/ui/Avatar";
import EmptyState from "../components/ui/EmptyState";
import {
  IconUsers,
  IconBriefcase,
  IconBook,
  IconGraduationCap,
  IconPlus,
  IconUser,
} from "../components/icons";

const STAT_STYLES = [
  {
    icon: IconUsers,
    wrap: "bg-brand-50 text-brand-600",
    accent: "before:bg-brand-500",
    to: "/pegawai",
  },
  {
    icon: IconBriefcase,
    wrap: "bg-emerald-50 text-emerald-600",
    accent: "before:bg-emerald-500",
    to: "/jabatan",
  },
  {
    icon: IconBook,
    wrap: "bg-amber-50 text-amber-600",
    accent: "before:bg-amber-500",
    to: "/mapel",
  },
  {
    icon: IconGraduationCap,
    wrap: "bg-violet-50 text-violet-600",
    accent: "before:bg-violet-500",
    to: "/pegawai",
  },
];

function sapaan() {
  const h = new Date().getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

// Angka yang "menghitung naik" dari 0 ke nilai target
function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || !target) {
      setValue(target || 0);
      return;
    }
    let frame;
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [addRipples, addAddRipple] = useRipple();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [genderSplit, setGenderSplit] = useState({ L: 0, P: 0 });

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [pegawaiRes, jabatanRes, mapelRes] = await Promise.all([
          getPegawaiList({ page: 1, per_page: 200 }),
          getAllJabatan(),
          getAllMapel(),
        ]);

        if (ignore) return;

        const items = pegawaiRes.items || [];
        const withMapel = items.filter((p) => p.mapel).length;
        const male = items.filter((p) => p.jenis_kelamin === "L").length;
        const female = items.filter((p) => p.jenis_kelamin === "P").length;

        setStats({
          totalPegawai: pegawaiRes.pagination?.total ?? items.length,
          totalJabatan: jabatanRes.length,
          totalMapel: mapelRes.length,
          totalPengajarMapel: withMapel,
        });
        setGenderSplit({ L: male, P: female });
        setRecent([...items].slice(-5).reverse());
      } catch (err) {
        if (!ignore)
          setError(
            err.response?.data?.message || "Gagal memuat ringkasan data.",
          );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const totalGender = genderSplit.L + genderSplit.P;

  const tanggal = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 px-6 py-6 text-white shadow-soft sm:flex-row sm:items-center">
        {/* motif titik halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative">
          <p className="text-sm text-brand-100">
            {sapaan()}, {tanggal}
          </p>
          <h2 className="text-xl font-extrabold">{user?.nama} 👋</h2>
          <p className="mt-1 text-sm text-brand-100">
            Berikut ringkasan data kepegawaian SMA Muhammadiyah Sokaraja hari
            ini.
          </p>
        </div>
        {isAdmin && (
          <Link
            to="/pegawai"
            onPointerDown={addAddRipple}
            className="pressable relative inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 shadow-sm hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lg active:translate-y-0"
          >
            <IconPlus size={17} className="relative" />
            <span className="relative">Tambah Pegawai</span>
            {addRipples}
          </Link>
        )}
      </div>

      {error && (
        <div className="animate-shake rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total Pegawai", value: stats?.totalPegawai ?? 0 },
              { label: "Jabatan Tersedia", value: stats?.totalJabatan ?? 0 },
              { label: "Mata Pelajaran", value: stats?.totalMapel ?? 0 },
              {
                label: "Pegawai Mengampu Mapel",
                value: stats?.totalPengajarMapel ?? 0,
              },
            ].map((s, i) => (
              <StatCard
                key={s.label}
                {...s}
                style={STAT_STYLES[i]}
                delay={i * 70}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div
              className="card animate-page-in lg:col-span-2"
              style={{ animationDelay: "150ms" }}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Pegawai Terbaru
                </h3>
                <Link
                  to="/pegawai"
                  className="pressable group rounded-md px-2 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-50 hover:text-brand-700"
                >
                  Lihat semua{" "}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </Link>
              </div>
              {recent.length === 0 ? (
                <EmptyState
                  icon={IconUser}
                  title="Belum ada data pegawai"
                  description="Data pegawai yang ditambahkan akan muncul di sini."
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recent.map((p, i) => (
                    <li
                      key={p.id}
                      className="group flex animate-row-in items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                      style={{ animationDelay: `${250 + i * 60}ms` }}
                    >
                      <div className="transition-transform duration-300 group-hover:scale-110">
                        <Avatar name={p.nama} src={p.foto?.path} size={38} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {p.nama}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {p.jabatan?.nama || "Tanpa jabatan"}
                          {p.mapel ? ` · ${p.mapel.nama}` : ""}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          p.jenis_kelamin === "L"
                            ? "bg-brand-50 text-brand-600"
                            : "bg-rose-50 text-rose-500"
                        }`}
                      >
                        {p.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className="card animate-page-in p-5"
              style={{ animationDelay: "220ms" }}
            >
              <h3 className="text-sm font-bold text-slate-800">
                Distribusi Gender
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Berdasarkan seluruh data pegawai
              </p>

              <div className="mt-5 space-y-4">
                <GenderBar
                  label="Laki-laki"
                  value={genderSplit.L}
                  total={totalGender}
                  color="bg-brand-500"
                />
                <GenderBar
                  label="Perempuan"
                  value={genderSplit.P}
                  total={totalGender}
                  color="bg-rose-400"
                />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
                <QuickLink to="/pegawai" icon={IconUsers} label="Pegawai" />
                <QuickLink to="/jabatan" icon={IconBriefcase} label="Jabatan" />
                <QuickLink to="/mapel" icon={IconBook} label="Mapel" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, style, delay }) {
  const [ripples, addRipple] = useRipple();
  const shown = useCountUp(value);
  const Icon = style.icon;

  return (
    <Link
      to={style.to}
      onPointerDown={addRipple}
      className={`stat-card card-hover pressable group block animate-pop-in hover:-translate-y-1 active:translate-y-0 ${style.accent}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${style.wrap}`}
      >
        <Icon size={19} />
      </div>
      <p className="relative mt-3 text-2xl font-extrabold tabular-nums text-slate-800">
        {shown}
      </p>
      <p className="relative text-xs font-medium text-slate-500">{label}</p>
      <span className="text-slate-400">{ripples}</span>
    </Link>
  );
}

function GenderBar({ label, value, total, color }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  const [width, setWidth] = useState(0);

  // mulai dari 0 lalu memanjang ke persentase sebenarnya
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 120);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>{label}</span>
        <span>
          {value} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function QuickLink({ to, icon: Icon, label }) {
  const [ripples, addRipple] = useRipple();

  return (
    <Link
      to={to}
      onPointerDown={addRipple}
      className="pressable group flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
    >
      <Icon
        size={18}
        className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
      />
      <span className="relative text-[11px] font-semibold">{label}</span>
      {ripples}
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card p-5">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
            <div className="mt-3 h-7 w-12 animate-pulse rounded-md bg-slate-100" />
            <div className="mt-2 h-3 w-24 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-5 lg:col-span-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 animate-pulse rounded-full bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
        <div className="card space-y-4 p-5">
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
          <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
