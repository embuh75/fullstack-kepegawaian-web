import { useCallback, useState } from "react";

/**
 * Efek "riak air" saat elemen dipencet.
 * Pakai: const [ripples, addRipple] = useRipple();
 *        <button className="pressable" onPointerDown={addRipple}>... {ripples}</button>
 * Elemen induk wajib punya class `relative overflow-hidden` (sudah ada di .pressable).
 */
export default function useRipple() {
  const [items, setItems] = useState([]);

  const addRipple = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const id = Date.now() + Math.random();
    setItems((prev) => [
      ...prev,
      {
        id,
        size,
        x: e.clientX - rect.left - size / 2,
        y: e.clientY - rect.top - size / 2,
      },
    ]);
    setTimeout(() => setItems((prev) => prev.filter((r) => r.id !== id)), 650);
  }, []);

  const ripples = items.map((r) => (
    <span
      key={r.id}
      className="ripple-dot opacity-30"
      style={{ width: r.size, height: r.size, left: r.x, top: r.y }}
    />
  ));

  return [ripples, addRipple];
}
