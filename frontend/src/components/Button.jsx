import useRipple from "../hooks/useRipple";

const VARIANTS = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

export default function Button({
  variant = "primary",
  className = "",
  loading = false,
  children,
  onPointerDown,
  disabled,
  ...props
}) {
  const [ripples, addRipple] = useRipple();

  return (
    <button
      {...props}
      disabled={disabled || loading}
      onPointerDown={(e) => {
        addRipple(e);
        onPointerDown?.(e);
      }}
      className={`${VARIANTS[variant]} ${className}`}
    >
      {loading && <Spinner />}
      <span className="relative">{children}</span>
      {ripples}
    </button>
  );
}

export function Spinner({ className = "h-4 w-4" }) {
  return (
    <svg
      className={`${className} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeOpacity=".25"
        strokeWidth="4"
      />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
