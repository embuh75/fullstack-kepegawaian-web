import React from "react";
import Avatar from "../Avatar";
import IconButton from "../IconButton";
import { IconEdit, IconTrash } from "../../icons";
import { ROLE_LABEL } from "./constants";

const TH = "px-5 py-3 font-semibold";

const ROLE_BADGE = {
  admin: "bg-brand-50 text-brand-700",
  user: "bg-slate-100 text-slate-600",
};

/**
 * `page` dipakai sebagai bagian dari key baris, supaya animasi masuk berulang tiap pindah halaman.
 * Tombol hapus disembunyikan pada akun yang sedang login.
 */
export default function PenggunaTable({ items, page, currentUserId, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-400">
            <th scope="col" className={TH}>Pengguna</th>
            <th scope="col" className={TH}>Email</th>
            <th scope="col" className={TH}>WhatsApp</th>
            <th scope="col" className={TH}>Peran</th>
            <th scope="col" className={`${TH} text-right`}>Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((p, i) => {
            const isSelf = p.id === currentUserId;
            return (
              <tr
                key={`${p.id}-${page}`}
                className="group animate-row-in transition-colors hover:bg-brand-50/40"
                style={{ animationDelay: `${i * 35}ms` }}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="block transition-transform duration-300 group-hover:scale-110">
                      <Avatar name={p.nama} src={p.foto?.path} size={36} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {p.nama}
                      </p>
                      {isSelf && (
                        <p className="text-xs font-medium text-brand-600">Akun Anda</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-600">{p.email || "-"}</td>
                <td className="px-5 py-3 text-slate-600">{p.whatsapp || "-"}</td>
                <td className="px-5 py-3">
                  <span className={`badge ${ROLE_BADGE[p.role] ?? ROLE_BADGE.user}`}>
                    {ROLE_LABEL[p.role] ?? p.role}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1.5">
                    <IconButton
                      onClick={() => onEdit(p)}
                      label={`Edit ${p.nama}`}
                      className="hover:bg-brand-50 hover:text-brand-600"
                    >
                      <IconEdit size={16} />
                    </IconButton>
                    {!isSelf && (
                      <IconButton
                        onClick={() => onDelete(p)}
                        label={`Hapus ${p.nama}`}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <IconTrash size={16} />
                      </IconButton>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}