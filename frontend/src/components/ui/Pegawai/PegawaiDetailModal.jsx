import React from "react";
import Modal from "../Modal";
import Avatar from "../Avatar";
import {
  IconLoader,
  IconIdCard,
  IconPhone,
  IconMail,
  IconCalendar,
  IconGraduationCap,
  IconHeartPulse,
  IconUser,
} from "../../icons";
import { STATUS_LABEL } from "./constants";
import { formatDate } from "./utils";
import { DetailGrid } from "./FormParts";

/**
 * `detail` = { data, loading } atau null (modal tertutup).
 * `data` awalnya data ringkas dari list, lalu diganti data lengkap dari API.
 */
export default function PegawaiDetailModal({ detail, jabatanMap, mapelMap, onClose }) {
  const p = detail?.data;

  let body = null;
  if (p) {
    const jabatanNama = p.jabatan?.nama || jabatanMap[p.jabatan] || "Tanpa jabatan";
    const mapelNama = p.mapel?.nama || mapelMap[p.mapel];

    const tempatTanggalLahir = [p.tempat_lahir, formatDate(p.tanggal_lahir)]
      .filter(Boolean)
      .join(", ");
    const kampusJurusan = [p.nama_kampus, p.jurusan].filter(Boolean).join(" - ");

    body = (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="block animate-pop-in">
            <Avatar name={p.nama} src={p.foto?.path} size={64} />
          </span>
          <div className="animate-fade-in">
            <h4 className="text-base font-bold text-slate-800">{p.nama}</h4>
            <p className="text-sm text-slate-500">
              {jabatanNama}
              {mapelNama && ` · ${mapelNama}`}
            </p>
          </div>
          {detail.loading && (
            <IconLoader size={16} className="ml-auto text-slate-400" />
          )}
        </div>

        <DetailGrid
          items={[
            { icon: IconIdCard, label: "Nomor KTP", value: p.nomor_ktp },
            { icon: IconIdCard, label: "Nomor NBM", value: p.nomor_nbm },
            {
              icon: IconUser,
              label: "Jenis Kelamin",
              value: p.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan",
            },
            { icon: IconHeartPulse, label: "Status", value: STATUS_LABEL[p.status] },
            { icon: IconCalendar, label: "Tempat, Tgl Lahir", value: tempatTanggalLahir },
            { icon: IconPhone, label: "Telepon", value: p.nomor_telephone },
            { icon: IconPhone, label: "Kontak Darurat", value: p.kontak_darurat },
            { icon: IconMail, label: "Email", value: p.alamat_email },
            {
              icon: IconGraduationCap,
              label: "Pendidikan Terakhir",
              value: p.pendidikan_terakhir,
            },
            { icon: IconGraduationCap, label: "Kampus / Jurusan", value: kampusJurusan },
            { icon: IconCalendar, label: "Tahun Lulus", value: p.tahun_lulus },
            { icon: IconHeartPulse, label: "Nomor BPJS", value: p.nomor_bpjs },
          ]}
        />

        <div className="animate-fade-in">
          <p className="field-label">Alamat Rumah</p>
          <p className="text-sm text-slate-700">{p.alamat_rumah || "-"}</p>
        </div>
      </div>
    );
  }

  return (
    <Modal
      open={Boolean(p)}
      onClose={onClose}
      title="Detail Pegawai"
      description={p?.nama}
      size="lg"
    >
      {body}
    </Modal>
  );
}