import { EMAIL_REGEX, PHONE_REGEX } from "../pegawai/constants";
import { EMPTY_FORM, NAMA_MIN, PASSWORD_MIN, ROLE_OPTIONS } from "./constants";

const str = (value) => String(value ?? "").trim();

/** Data pengguna dari API -> nilai awal form. `null` berarti form tambah baru. */
export function penggunaToForm(item) {
  if (!item) return { ...EMPTY_FORM };
  return {
    ...EMPTY_FORM,
    nama: item.nama || "",
    email: item.email || "",
    whatsapp: item.whatsapp || "",
    role: item.role || "user",
  };
}

/** Mengembalikan objek error per field. Objek kosong = valid. */
export function validatePengguna(form, { isEdit }) {
  const errs = {};

  const nama = str(form.nama);
  if (!nama) errs.nama = "Nama wajib diisi.";
  else if (nama.length < NAMA_MIN) errs.nama = `Nama minimal ${NAMA_MIN} karakter.`;

  const email = str(form.email);
  if (!email) errs.email = "Email wajib diisi.";
  else if (!EMAIL_REGEX.test(email)) errs.email = "Format email tidak valid.";

  const wa = str(form.whatsapp);
  if (wa && !PHONE_REGEX.test(wa)) errs.whatsapp = "Format tidak valid. Contoh: 081234567890";

  // Password wajib saat tambah, opsional saat edit (kosong = tidak diganti)
  const { password } = form;
  if (!isEdit && !password) errs.password = "Password wajib diisi.";
  else if (password && password.length < PASSWORD_MIN)
    errs.password = `Password minimal ${PASSWORD_MIN} karakter.`;

  return errs;
}

/** Form -> payload ke API. Field password hanya dikirim kalau diisi. */
export function buildPayload(form) {
  const payload = {
    nama: str(form.nama),
    email: str(form.email),
    whatsapp: str(form.whatsapp),
    role: form.role,
  };
  if (form.password) {
    payload.password = form.password;
    payload.confirm_password = form.confirm_password;
  }
  return payload;
}