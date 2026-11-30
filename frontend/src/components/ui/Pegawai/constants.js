export const PER_PAGE = 10;

export const PHONE_REGEX = /^(08|628|\+628)[0-9]{7,11}$/;
export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export const FOTO_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const FOTO_MAX_BYTES = 1024 * 1024; // 1MB

export const EMPTY_FORM = {
  nama: "",
  nomor_ktp: "",
  nomor_nbm: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "L",
  status: "Belum_Menikah",
  alamat_rumah: "",
  nomor_telephone: "",
  alamat_email: "",
  pendidikan_terakhir: "",
  nama_kampus: "",
  jurusan: "",
  tahun_lulus: "",
  jabatan: "",
  mapel: "",
  nomor_bpjs: "",
  kontak_darurat: "",
};

export const STATUS_LABEL = {
  Belum_Menikah: "Belum Menikah",
  Menikah: "Menikah",
  Duda: "Duda / Janda",
};

export const PENDIDIKAN_OPTIONS = ["SD", "SMP", "SMA/SMK", "D3", "S1", "S2", "S3"];