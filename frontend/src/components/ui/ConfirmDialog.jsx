import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IconAlertTriangle, IconLoader } from "../icons";

export default function ConfirmDialog({
  open,
  title = "Konfirmasi",
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  loading = false,
  danger = true,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descId = useId();

  // Nilai terbaru disimpan di ref supaya efek di bawah cukup bergantung pada `open`
  const latest = useRef({ loading, onCancel });
  useEffect(() => {
    latest.current = { loading, onCancel };
  });

  // Jangan biarkan dialog tertutup (overlay, Esc) saat proses berjalan
  const handleCancel = () => {
    if (!loading) onCancel?.();
  };

  useEffect(() => {
    if (!open) return;

    function onKey(e) {
      if (e.key !== "Escape") return;
      // Fase capture + stopPropagation: Esc hanya menutup dialog ini,
      // tidak ikut menutup <Modal> yang mungkin ada di bawahnya.
      e.stopPropagation();
      if (!latest.current.loading) latest.current.onCancel?.();
    }
    document.addEventListener("keydown", onKey, true);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  // Dirender ke <body> lewat portal. Tanpa ini, `position: fixed` mengikuti
  // elemen induk yang punya transform (wrapper animasi halaman di Layout),
  // sehingga overlay tidak menutupi seluruh layar dan dialog tampak bergeser.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
        onClick={handleCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="relative w-full max-w-sm animate-scale-in rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            danger ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
          }`}
        >
          <IconAlertTriangle size={22} />
        </div>
        <h3 id={titleId} className="mt-4 text-base font-bold text-slate-800">
          {title}
        </h3>
        {description && (
          <p id={descId} className="mt-1.5 break-words text-sm leading-relaxed text-slate-500">
            {description}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          {/* Fokus awal di "Batal": menekan Enter tanpa sengaja tidak menjalankan aksi */}
          <button
            type="button"
            autoFocus
            className="btn-secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <IconLoader size={16} />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}