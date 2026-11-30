import { useEffect, useRef, useState } from "react";

/** Angka yang "menghitung" dari nilai tampil saat ini menuju `target`. */
export default function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0); // nilai yang sedang tampil, jadi titik awal animasi berikutnya

  useEffect(() => {
    const to = target || 0;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      fromRef.current = to;
      setValue(to);
      return;
    }

    const from = fromRef.current;
    if (from === to) return;

    let frame;
    const start = performance.now();

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (to - from) * eased);
      fromRef.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}