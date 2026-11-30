import React from "react";
import Avatar from "../Avatar";
import IconButton from "../IconButton";
import { IconEye, IconEdit, IconTrash } from "../../icons";

const TH = "px-5 py-3 font-semibold";

/** `page` dipakai sebagai bagian dari key baris, supaya animasi masuk berulang tiap pindah halaman. */
export default function PegawaiTable({ items, page, isAdmin, onDetail, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-400">
            <th scope="col" className={TH}>Nama</th>
            <th scope="col" className={TH}>Jabatan</th>
            <th scope="col" className={TH}>Mapel</th>
            <th scope="col" className={TH}>Kontak</th>
            <th scope="col" className={TH}>BPJS</th>
            <th scope="col" className={`${TH} text-right`}>Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((p, i) => (
            <tr
              key={`${p.id}-${page}`}
              className="group animate-row-in transition-colors hover:bg-brand-50/40"
              style={{ animationDelay: `${i * 35}ms` }}
            >
              <td className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => onDetail(p)}
                  className="flex items-center gap-3 text-left"
                >
                  <span className="block transition-transform duration-300 group-hover:scale-110">
                    <Avatar name={p.nama} src={p.foto?.path} size={36} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-700 transition-colors group-hover:text-brand-600">
                      {p.nama}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {p.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                    </p>
                  </div>
                </button>
              </td>
              <td className="px-5 py-3 text-slate-600">{p.jabatan?.nama || "-"}</td>
              <td className="px-5 py-3 text-slate-600">{p.mapel?.nama || "-"}</td>
              <td className="px-5 py-3 text-slate-600">
                <p>{p.nomor_telephone}</p>
                {p.kontak_darurat && (
                  <p className="text-xs text-slate-400">Darurat: {p.kontak_darurat}</p>
                )}
              </td>
              <td className="px-5 py-3 text-slate-600">
                {p.nomor_bpjs || <span className="text-slate-300">-</span>}
              </td>
              <td className="px-5 py-3">
                <div className="flex justify-end gap-1.5">
                  <IconButton
                    onClick={() => onDetail(p)}
                    label={`Lihat detail ${p.nama}`}
                    className="hover:bg-slate-100 hover:text-slate-700"
                  >
                    <IconEye size={16} />
                  </IconButton>
                  {isAdmin && (
                    <>
                      <IconButton
                        onClick={() => onEdit(p)}
                        label={`Edit ${p.nama}`}
                        className="hover:bg-brand-50 hover:text-brand-600"
                      >
                        <IconEdit size={16} />
                      </IconButton>
                      <IconButton
                        onClick={() => onDelete(p)}
                        label={`Hapus ${p.nama}`}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <IconTrash size={16} />
                      </IconButton>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}