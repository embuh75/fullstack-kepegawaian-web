import { useEffect, useRef, useState, React } from "react";
import { useToast } from "../../../context/ToastContext";
import Button from "../../Button";
import { IconUpload, IconUser } from "../../icons";

export const FOTO_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const FOTO_MAX_BYTES = 1024 * 1024; // 1MB

/**
 * Pemilih foto dengan pratinjau.
 *   initialUrl = foto yang sudah ada (mode edit), boleh null
 *   onChange   = dipanggil dengan File yang lolos validasi
 *
 * Kotak pratinjau hanya kemudahan untuk mouse; akses keyboard lewat tombol di sebelahnya.
 */
export default function FotoPicker({ initialUrl = null, onChange }) {
  const toast = useToast();
  const [preview, setPreview] = useState(initialUrl);
  const inputRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Bebaskan memori blob pratinjau saat komponen dilepas
  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  const pick = () => inputRef.current?.click();

  function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!FOTO_ALLOWED_TYPES.includes(file.type)) {
      toast.error("Format foto harus JPG, PNG, WEBP, atau GIF.");
      e.target.value = "";
      return;
    }
    if (file.size > FOTO_MAX_BYTES) {
      toast.error("Ukuran foto maksimal 1MB.");
      e.target.value = "";
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = URL.createObjectURL(file);
    setPreview(objectUrlRef.current);
    onChange?.(file);
  }

  return (
    <div className="flex items-center gap-4">
      <div
        role="presentation"
        onClick={pick}
        className="group/foto flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-slate-100 ring-2 ring-transparent transition-all duration-200 hover:ring-brand-300 active:scale-95"
      >
        {preview ? (
          <img
            key={preview}
            src={preview}
            alt="Pratinjau foto"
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
        <Button type="button" variant="secondary" onClick={pick} className="!py-2 text-xs">
          <span className="flex items-center gap-2">
            <IconUpload size={14} />
            {preview ? "Ganti Foto" : "Unggah Foto"}
          </span>
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={FOTO_ALLOWED_TYPES.join(",")}
          onChange={handleChange}
          className="hidden"
        />
        <p className="mt-1.5 text-xs text-slate-400">
          JPG, PNG, WEBP, atau GIF. Maks 1MB.
        </p>
      </div>
    </div>
  );
}