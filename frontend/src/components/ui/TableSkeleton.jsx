/** Placeholder saat tabel pertama kali dimuat. `withActions` menambah kolom tombol aksi. */
export default function TableSkeleton({ rows = 5, withActions = false }) {
  return (
    <div className="divide-y divide-slate-100" role="status" aria-label="Memuat data">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-6 px-5 py-4">
          <div
            className="h-3.5 animate-pulse rounded-full bg-slate-100"
            style={{ width: `${30 + ((i * 11) % 25)}%` }}
          />
          <div className="h-5 w-14 animate-pulse rounded-full bg-slate-100" />
          {withActions && (
            <div className="ml-auto flex gap-2">
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}