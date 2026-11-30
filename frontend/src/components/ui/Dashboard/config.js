import {
  IconUsers,
  IconBriefcase,
  IconBook,
  IconGraduationCap,
} from "../../icons";

/** Jumlah pegawai yang diambil untuk menghitung ringkasan di sisi klien. */
export const PEGAWAI_LIMIT = 200;

/** `key` mengacu ke properti pada `summary.stats`. */
export const STAT_CARDS = [
  {
    key: "totalPegawai",
    label: "Total Pegawai",
    icon: IconUsers,
    wrap: "bg-brand-50 text-brand-600",
    accent: "before:bg-brand-500",
    to: "/pegawai",
  },
  {
    key: "totalJabatan",
    label: "Jabatan Tersedia",
    icon: IconBriefcase,
    wrap: "bg-emerald-50 text-emerald-600",
    accent: "before:bg-emerald-500",
    to: "/jabatan",
  },
  {
    key: "totalMapel",
    label: "Mata Pelajaran",
    icon: IconBook,
    wrap: "bg-amber-50 text-amber-600",
    accent: "before:bg-amber-500",
    to: "/mapel",
  },
  {
    key: "totalPengajarMapel",
    label: "Pegawai Mengampu Mapel",
    icon: IconGraduationCap,
    wrap: "bg-violet-50 text-violet-600",
    accent: "before:bg-violet-500",
    to: "/pegawai",
  },
];

export const QUICK_LINKS = [
  { to: "/pegawai", icon: IconUsers, label: "Pegawai" },
  { to: "/jabatan", icon: IconBriefcase, label: "Jabatan" },
  { to: "/mapel", icon: IconBook, label: "Mapel" },
];