import useRipple from "../../hooks/useRipple";

/** Tombol ikon kecil (edit / hapus) dengan efek tekan dan riak. */
export default function IconButton({ onClick, label, className = "", children }) {
  const [ripples, addRipple] = useRipple();

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={addRipple}
      aria-label={label}
      title={label}
      className={`pressable group/icon rounded-lg p-2 text-slate-500 active:scale-90 ${className}`}
    >
      <span className="relative block transition-transform duration-200 group-hover/icon:-rotate-12 group-hover/icon:scale-110">
        {children}
      </span>
      {ripples}
    </button>
  );
}