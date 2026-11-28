import { Link } from "react-router-dom";
import useRipple from "../hooks/useRipple";
import { IconChevronRight } from "./icons";

export default function ActionTile({
  to,
  icon: Icon,
  title,
  desc,
  tone = "brand",
  style,
}) {
  const [ripples, addRipple] = useRipple();
  const tones = {
    brand:
      "bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white",
    kapur:
      "bg-kapur-100 text-amber-700 group-hover:bg-kapur-400 group-hover:text-brand-950",
    emerald:
      "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white",
  };

  return (
    <Link
      to={to}
      onPointerDown={addRipple}
      style={style}
      className="card pressable group flex animate-pop-in items-center gap-4 p-5 text-brand-600 hover:-translate-y-1 hover:shadow-lift hover:ring-brand-200 active:translate-y-0"
    >
      <span
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors duration-300 ${tones[tone]}`}
      >
        <Icon className="h-6 w-6" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-bold text-slate-900">{title}</span>
        <span className="block text-sm text-slate-500">{desc}</span>
      </span>
      <IconChevronRight className="relative h-5 w-5 text-slate-300 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand-500" />
      {ripples}
    </Link>
  );
}
