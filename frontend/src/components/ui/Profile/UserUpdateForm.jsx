import { useState,React } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import {
  IconMail,
  IconEye,
  IconEyeOff,
  IconAlertTriangle,
  IconUser,
  IconPhone,
} from "../../icons";
import Button from "../../Button";
import FotoPicker from "../Pengguna/FotoPicker";
// Komponen dan regex bersama. Sebaiknya nanti dipindah ke components/ui dan lib/validators.
import { Field } from "../Pegawai/FormParts";
import { EMAIL_REGEX, PHONE_REGEX } from "../Pegawai/constants";

const NAMA_MIN = 3; // samakan dengan aturan backend
const PASSWORD_MIN = 8;

/**
 * Form ubah profil sendiri. Field yang dikosongkan dianggap TIDAK diubah
 * (tidak dikirim ke server). `current_password` selalu wajib.
 *
 * Mengasumsikan `user` sudah tersedia saat dirender. Beri `key={user.id}`
 * di pemanggil kalau komponen ini bisa dipakai untuk akun yang berganti.
 */
export default function UserUpdateForm({ user }) {
  const { updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(() => ({
    nama: user?.nama ?? "",
    email: user?.email ?? "",
    whatsapp: user?.whatsapp ?? "",
    new_password: "",
    current_password: "",
  }));
  const [fotoFile, setFotoFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    // Pesan error hilang begitu pengguna mulai memperbaiki field-nya
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  const bind = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setField(name, e.target.value),
  });

  function validate() {
    const errs = {};
    const nama = form.nama.trim();
    const email = form.email.trim();
    const wa = form.whatsapp.trim();

    // Field kosong = tidak diubah, jadi hanya divalidasi kalau diisi
    if (nama && nama.length < NAMA_MIN) errs.nama = `Nama minimal ${NAMA_MIN} karakter.`;
    if (email && !EMAIL_REGEX.test(email)) errs.email = "Format email tidak valid.";
    if (wa && !PHONE_REGEX.test(wa)) errs.whatsapp = "Format tidak valid. Contoh: 081234567890";
    if (form.new_password && form.new_password.length < PASSWORD_MIN)
      errs.new_password = `Password minimal ${PASSWORD_MIN} karakter.`;
    if (!form.current_password) errs.current_password = "Password sekarang wajib diisi.";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Susun FormData dari state (bukan dari DOM), supaya tidak ikut terkirim
    // bagian `foto` kosong saat pengguna tidak memilih foto baru.
    const fd = new FormData();
    for (const key of ["nama", "email", "whatsapp"]) {
      const value = form[key].trim();
      if (value) fd.append(key, value);
    }
    if (form.new_password) fd.append("new_password", form.new_password);
    fd.append("current_password", form.current_password);
    if (fotoFile) fd.append("foto", fotoFile);

    setSaving(true);
    try {
      await updateUser(fd);
      toast.success("Informasi pengguna berhasil diperbarui.");
      // Jangan biarkan password tertinggal di form setelah berhasil
      setForm((prev) => ({ ...prev, new_password: "", current_password: "" }));
      setFotoFile(null);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === "object") setErrors(apiErrors);
      setError(
        err.response?.data?.message ||
          (err.response
            ? "Gagal memperbarui data pengguna."
            : "Tidak dapat terhubung ke server."),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Update Informasi Pengguna
      </h2>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        {error && (
          <div
            role="alert"
            className="flex animate-shake items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <IconAlertTriangle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Field label="Nama" error={errors.nama}>
          <IconInput
            icon={IconUser}
            error={errors.nama}
            autoComplete="name"
            placeholder="Nama Lengkap"
            {...bind("nama")}
          />
        </Field>

        <FotoPicker initialUrl={user?.foto?.path ?? null} onChange={setFotoFile} />

        <Field label="Email" error={errors.email}>
          <IconInput
            icon={IconMail}
            error={errors.email}
            type="email"
            autoComplete="email"
            placeholder="nama@gmail.com"
            {...bind("email")}
          />
        </Field>

        <Field label="Whatsapp" error={errors.whatsapp}>
          <IconInput
            icon={IconPhone}
            error={errors.whatsapp}
            type="tel"
            autoComplete="tel"
            placeholder="Nomor Whatsapp"
            {...bind("whatsapp")}
          />
        </Field>

        <Field
          label="Password Baru"
          error={errors.new_password}
          hint="Kosongkan jika tidak diganti"
        >
          <PasswordInput
            show={showNewPassword}
            onToggle={() => setShowNewPassword((v) => !v)}
            error={errors.new_password}
            autoComplete="new-password"
            placeholder="••••••••"
            {...bind("new_password")}
          />
        </Field>

        <Field
          label="Password Sekarang"
          error={errors.current_password}
          hint="Wajib untuk menyimpan"
        >
          <PasswordInput
            show={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
            error={errors.current_password}
            autoComplete="current-password"
            placeholder="••••••••"
            {...bind("current_password")}
          />
        </Field>

        <Button type="submit" loading={saving} className="mt-4 w-full">
          Simpan
        </Button>
      </form>
    </div>
  );
}

/**
 * Input dengan ikon di kiri. `id` dan atribut aria disuntikkan oleh <Field>
 * lewat props, lalu diteruskan ke <input>.
 */
function IconInput({ icon: Icon, error, className = "", ...props }) {
  return (
    <div className="group relative">
      <Icon
        size={17}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
      />
      <input
        {...props}
        className={`input-field !pl-10 ${error ? "input-error" : ""} ${className}`}
      />
    </div>
  );
}

function PasswordInput({ show, onToggle, error, className = "", ...props }) {
  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className={`input-field !pr-11 ${error ? "input-error" : ""} ${className}`}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
        aria-pressed={show}
        className="pressable absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <span key={show ? "on" : "off"} className="block animate-pop-in">
          {show ? <IconEyeOff size={17} /> : <IconEye size={17} />}
        </span>
      </button>
    </div>
  );
}