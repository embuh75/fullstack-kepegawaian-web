import { useEffect, useMemo, useState, React } from "react";
import { useAuth } from "../context/AuthContext";
import { getPegawaiList } from "../services/pegawaiService";
import { getAllJabatan } from "../services/jabatanService";
import { getAllMapel } from "../services/mapelService";
import { PEGAWAI_LIMIT, STAT_CARDS } from "../components/ui/Dashboard/config";
import {
  buildSummary,
  formatTanggal,
  sapaan,
} from "../components/ui/Dashboard/summary";
import {
  StatCard,
  RecentPegawaiCard,
  GenderCard,
  DashboardSkeleton,
} from "../components/ui/Dashboard/DashboardParts";

export default function Dashboard() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    setError("");

    Promise.all([
      getPegawaiList({ page: 1, per_page: PEGAWAI_LIMIT }),
      getAllJabatan(),
      getAllMapel(),
    ])
      .then(([pegawaiRes, jabatan, mapel]) => {
        if (!ignore) setSummary(buildSummary({ pegawaiRes, jabatan, mapel }));
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.response?.data?.message || "Gagal memuat ringkasan data.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Sapaan dan tanggal cukup dihitung sekali per kunjungan halaman
  const greeting = useMemo(() => sapaan(), []);
  const tanggal = useMemo(() => formatTanggal(), []);

  let body;
  if (loading) {
    body = <DashboardSkeleton />;
  } else if (error) {
    // Jangan tampilkan angka 0 saat gagal memuat, itu menyesatkan
    body = (
      <div
        role="alert"
        className="card animate-shake flex flex-col items-center gap-3 px-6 py-12 text-center"
      >
        <p className="text-sm text-red-600">{error}</p>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setReloadKey((k) => k + 1)}
        >
          Coba lagi
        </button>
      </div>
    );
  } else {
    body = (
      <>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STAT_CARDS.map((card, i) => (
            <StatCard
              key={card.key}
              {...card}
              value={summary.stats[card.key]}
              delay={i * 70}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <RecentPegawaiCard items={summary.recent} />
          <GenderCard split={summary.genderSplit} basis={summary.basis} />
        </div>
      </>
    );
  }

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
            {greeting}, {tanggal}
          </p>
          <h2 className="text-xl font-extrabold">{user?.nama} 👋</h2>
          <p className="mt-1 text-sm text-brand-100">
            Berikut ringkasan data kepegawaian SMA Muhammadiyah Sokaraja hari
            ini.
          </p>
        </div>
      </div>

      {body}
    </div>
  );
}
