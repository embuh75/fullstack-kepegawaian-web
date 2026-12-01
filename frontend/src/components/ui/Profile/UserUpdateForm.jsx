import { toFormData } from "axios";
import { useState, useRef, React } from "react";
import { useAuth } from "../../../context/AuthContext";
import * as Icons from "../../icons";
import Button from "../../Button";

const {
  IconMail,
  IconEye,
  IconEyeOff,
  IconAlertTriangle,
  IconUser,
  IconUpload,
  IconPhone,
} = Icons;

export default function UserUpdateForm({ user }) {
  const { updateUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fotoPreview, setFotoPreview] = useState(user.foto?.path);
  const [fotoFile, setFotoFile] = useState(null);

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);

  function handleFotoChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    // Hapus URL preview sebelumnya
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    // Buat URL preview baru
    const previewUrl = URL.createObjectURL(file);

    previewUrlRef.current = previewUrl;

    setFotoFile(file);
    setFotoPreview(previewUrl);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(
      [...formData.entries()].filter(([key, value]) =>
        typeof value === "string" ? value.trim() !== "" : true,
      ),
    );

    try {
      await updateUser(toFormData(data));
    } catch (err) {
      setError(err.response?.data?.message);
    }
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Update Informasi Pengguna
      </h2>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        {/* pesan error */}
        {error && (
          <div
            role="alert"
            className="flex animate-shake items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <IconAlertTriangle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {/* nama */}
        <div>
          <label className="field-label">Nama</label>
          <div className="group relative">
            <IconUser
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
            />
            <input
              name="nama"
              defaultValue={user?.nama}
              autoComplete="name"
              placeholder="Nama Lengkap"
              className="input-field !pl-10"
            />
          </div>
        </div>
        {/* Foto */}
        <div className="flex items-center gap-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="group/foto flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-slate-100 ring-2 ring-transparent transition-all duration-200 hover:ring-brand-300 active:scale-95"
          >
            {fotoPreview ? (
              <img
                key={fotoPreview}
                src={fotoPreview}
                alt="Preview"
                className="h-full w-full animate-pop-in object-cover transition-transform duration-300 group-hover/foto:scale-105"
              />
            ) : (
              <IconUser
                size={28}
                className="text-slate-300 transition-colors group-hover/foto:text-brand-400"
              />
            )}
          </div>
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="!py-2 text-xs"
            >
              <span className="flex items-center gap-2">
                <IconUpload size={14} />
                {fotoPreview ? "Ganti Foto" : "Unggah Foto"}
              </span>
            </Button>
            <input
              name="foto"
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFotoChange}
              className="hidden"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              JPG, PNG, WEBP, atau GIF. Maks 1MB.
            </p>
          </div>
        </div>
        {/* email */}
        <div>
          <label className="field-label">Email</label>
          <div className="group relative">
            <IconMail
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
            />
            <input
              name="email"
              type="email"
              defaultValue={user?.email}
              autoComplete="username"
              placeholder="nama@gmail.com"
              className="input-field !pl-10"
            />
          </div>
        </div>
        {/* whatsapp */}
        <div>
          <label className="field-label">Whatsapp</label>
          <div className="group relative">
            <IconPhone
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
            />
            <input
              name="whatsapp"
              defaultValue={user?.whatsapp}
              autoComplete="whatsapp"
              placeholder="Nomor Whatsapp"
              className="input-field !pl-10"
            />
          </div>
        </div>
        {/* New Password */}
        <div>
          <label className="field-label">Password Baru</label>
          <div className="relative">
            <input
              name="new_password"
              type={showPassword ? "text" : "password"}
              autoComplete="new_password"
              placeholder="••••••••"
              className="input-field !pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="pressable absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              tabIndex={-1}
            >
              <span
                key={showPassword ? "on" : "off"}
                className="block animate-pop-in"
              >
                {showPassword ? (
                  <IconEyeOff size={17} />
                ) : (
                  <IconEye size={17} />
                )}
              </span>
            </button>
          </div>
        </div>
        {/* Current Password */}
        <div>
          <label className="field-label">Password Sekarang</label>
          <div className="relative">
            <input
              name="current_password"
              required
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="input-field !pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="pressable absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              tabIndex={-1}
            >
              <span
                key={showPassword ? "on" : "off"}
                className="block animate-pop-in"
              >
                {showPassword ? (
                  <IconEyeOff size={17} />
                ) : (
                  <IconEye size={17} />
                )}
              </span>
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-bold py-2 px-4 rounded-md mt-4 hover:bg-indigo-600 hover:to-blue-600 transition ease-in-out duration-150"
        >
          Simpan
        </button>
      </form>
    </div>
  );
}
