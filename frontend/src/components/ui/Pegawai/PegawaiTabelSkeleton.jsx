import React from "react";

export default function PegawaiTableSkeleton({ rows = 6 }) {
  return (
    <div className="divide-y divide-slate-100" role="status" aria-label="Memuat data pegawai">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-100" />
          <div className="w-40 space-y-2">
            <div
              className="h-3 animate-pulse rounded-full bg-slate-100"
              style={{ width: `${60 + ((i * 13) % 35)}%` }}
            />
            <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
          </div>
          <div className="hidden h-3 w-24 animate-pulse rounded-full bg-slate-100 sm:block" />
          <div className="hidden h-3 w-20 animate-pulse rounded-full bg-slate-100 md:block" />
          <div className="ml-auto flex gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}