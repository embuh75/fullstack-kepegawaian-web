import { EMAIL_REGEX, EMPTY_FORM, PHONE_REGEX } from "./constants";

const str = (value) => String(value ?? "").trim();

/** Mengembalikan "" jika kosong/tidak valid, supaya mudah digabung atau difilter. */
export function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Data pegawai dari API -> nilai awal form. `null` berarti form tambah baru. */
export function pegawaiToForm(item) {
  if (!item) return { ...EMPTY_FORM };

  const form = {};
  for (const key of Object.keys(EMPTY_FORM)) {
    form[key] = item[key] || EMPTY_FORM[key];
  }
  form.tanggal_lahir = item.tanggal_lahir ? item.tanggal_lahir.slice(0, 10) : "";
  form.jabatan = item.jabatan?.id ?? item.jabatan ?? "";
  form.mapel = item.mapel?.id ?? item.mapel ?? "";
  return form;
}

/** Mengembalikan objek error per field. Objek kosong = valid. */
export function validatePegawai(form) {
  const errs = {};
  const thisYear = new Date().getFullYear();

  if (str(form.nama).length < 5) errs.nama = "Nama minimal 5 karakter.";
  if (!/^\d{16}$/.test(str(form.nomor_ktp)))
    errs.nomor_ktp = "Nomor KTP harus tepat 16 digit angka.";
  if (str(form.nomor_nbm).length > 20) errs.nomor_nbm = "Maksimal 20 karakter.";
  if (!str(form.tempat_lahir)) errs.tempat_lahir = "Wajib diisi.";
  if (!form.tanggal_lahir) errs.tanggal_lahir = "Wajib diisi.";

  const alamat = str(form.alamat_rumah);
  if (!alamat) errs.alamat_rumah = "Wajib diisi.";
  else if (alamat.length > 150) errs.alamat_rumah = "Maksimal 150 karakter.";

  if (!PHONE_REGEX.test(str(form.nomor_telephone)))
    errs.nomor_telephone = "Format tidak valid. Contoh: 081234567890";
  if (form.alamat_email && !EMAIL_REGEX.test(str(form.alamat_email)))
    errs.alamat_email = "Format email tidak valid.";
  if (form.kontak_darurat) {
    const darurat = str(form.kontak_darurat);
    if (!PHONE_REGEX.test(darurat))
      errs.kontak_darurat = "Format tidak valid. Contoh: 081234567890";
    else if (darurat === str(form.nomor_telephone))
      errs.kontak_darurat =
        "Kontak darurat tidak boleh sama dengan nomor telepon utama.";
  }

  if (!form.jabatan) errs.jabatan = "Pilih jabatan.";

  const tahun = Number(form.tahun_lulus);
  if (form.tahun_lulus && (tahun < 1970 || tahun > thisYear))
    errs.tahun_lulus = `Tahun antara 1970 - ${thisYear}.`;

  return errs;
}