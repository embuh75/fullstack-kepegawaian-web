import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IconX } from "../icons";

const WIDTHS = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}) {
  const titleId = useId();
  const descId = useId();

  // Simpan onClose terbaru di ref supaya listener keyboard dan kunci scroll
  // tidak dipasang ulang setiap parent render.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    function onKey(e) {
      if (e.key === "Escape") onCloseRef.current?.();
    }
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  // Dirender ke <body> lewat portal. Tanpa ini, `position: fixed` mengikuti
  // elemen induk yang punya transform (mis. wrapper animasi halaman di Layout),
  // sehingga overlay tidak menutupi seluruh layar dan modal tampak turun/terpotong.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      <div
        className="fixed inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={`relative flex w-full ${WIDTHS[size]} max-h-[92dvh] animate-scale-in flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[85dvh]`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="text-sm font-bold text-slate-800 sm:text-base lg:text-lg"
            >
              {title}
            </h3>
            {description && (
              <p
                id={descId}
                className="mt-0.5 break-words text-xs text-slate-500 sm:text-sm"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup"
          >
            <IconX size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}