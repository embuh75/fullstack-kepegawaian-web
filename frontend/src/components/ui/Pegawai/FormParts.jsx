import { cloneElement, useId, React } from "react";

export function FormSection({ icon: Icon, title, optional, delay = 0, children }) {
  return (
    <div className="animate-page-in" style={{ animationDelay: `${delay}ms` }}>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50">
          <Icon size={15} className="text-brand-600" />
        </span>
        <h4 className="text-sm font-bold text-slate-700">{title}</h4>
        {optional && (
          <span className="text-xs font-normal text-slate-400">(opsional)</span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

/**
 * Membungkus satu input/select/textarea. `id`, `aria-invalid`, dan
 * `aria-describedby` disuntikkan otomatis, sehingga klik pada label
 * memfokuskan input dan pembaca layar membacakan pesan error.
 */
export function Field({ label, error, hint, className = "", children }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}{" "}
        {hint && (
          <span className="font-normal normal-case text-slate-400">
            &middot; {hint}
          </span>
        )}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="field-error animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

export function DetailGrid({ items }) {
  const visible = items.filter((item) => item.value);
  if (visible.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
      {visible.map(({ icon: Icon, label, value }, i) => (
        <div
          key={label}
          className="flex animate-row-in items-start gap-2.5"
          style={{ animationDelay: `${i * 30}ms` }}
        >
          <Icon size={15} className="mt-0.5 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">{label}</p>
            <p className="truncate text-sm font-medium text-slate-700">{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}