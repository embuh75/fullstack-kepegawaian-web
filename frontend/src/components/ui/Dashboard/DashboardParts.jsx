import { useEffect, useState, React } from "react";
import { Link } from "react-router-dom";
import useRipple from "../../../hooks/useRipple";
import useCountUp from "../Dashboard/useCountUp";
import Avatar from "../Avatar";
import EmptyState from "../EmptyState";
import { IconUser } from "../../icons";
import { QUICK_LINKS } from "./config";

export function StatCard({ label, value, icon: Icon, wrap, accent, to, delay }) {
  const [ripples, addRipple] = useRipple();
  const shown = useCountUp(value);

  return (
    <Link
      to={to}
      onPointerDown={addRipple}
      className={`stat-card card-hover pressable group block animate-pop-in hover:-translate-y-1 active:translate-y-0 ${accent}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${wrap}`}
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

export function RecentPegawaiCard({ items, delay = 150 }) {
  return (
    <div className="card animate-page-in lg:col-span-2" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h3 className="text-sm font-bold text-slate-800">Pegawai Terbaru</h3>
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

      {items.length === 0 ? (
        <EmptyState
          icon={IconUser}
          title="Belum ada data pegawai"
          description="Data pegawai yang ditambahkan akan muncul di sini."
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((p, i) => (
            <li
              key={p.id}
              className="group flex animate-row-in items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
              style={{ animationDelay: `${250 + i * 60}ms` }}
            >
              <div className="transition-transform duration-300 group-hover:scale-110">
                <Avatar name={p.nama} src={p.foto?.path} size={38} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-700">{p.nama}</p>
                <p className="truncate text-xs text-slate-400">
                  {p.jabatan?.nama || "Tanpa jabatan"}
                  {p.mapel?.nama && ` · ${p.mapel.nama}`}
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
  );
}

export function GenderCard({ split, basis, delay = 220 }) {
  const total = split.L + split.P;
  const partial = basis.counted < basis.total;

  return (
    <div className="card animate-page-in p-5" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="text-sm font-bold text-slate-800">Distribusi Gender</h3>
      <p className="mt-0.5 text-xs text-slate-400">
        {partial
          ? `Dihitung dari ${basis.counted} dari ${basis.total} pegawai`
          : "Berdasarkan seluruh data pegawai"}
      </p>

      <div className="mt-5 space-y-4">
        <GenderBar label="Laki-laki" value={split.L} total={total} color="bg-brand-500" />
        <GenderBar label="Perempuan" value={split.P} total={total} color="bg-rose-400" />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
        {QUICK_LINKS.map((link) => (
          <QuickLink key={link.to} {...link} />
        ))}
      </div>
    </div>
  );
}

function GenderBar({ label, value, total, color }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  const [width, setWidth] = useState(0);

  // Mulai dari 0 lalu memanjang ke persentase sebenarnya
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
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
      >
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

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Memuat ringkasan">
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