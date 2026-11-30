export function sapaan(date = new Date()) {
  const h = date.getHours();
  if (h < 4) return "Selamat malam";
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

export function formatTanggal(date = new Date()) {
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Urutkan dari yang terbaru: pakai `created_at` kalau ada, kalau tidak pakai `id`.
const sortKey = (p) =>
  p.created_at ? new Date(p.created_at).getTime() : Number(p.id) || 0;

export function newestFirst(items) {
  return [...items].sort((a, b) => sortKey(b) - sortKey(a));
}

/**
 * Menghitung seluruh angka dashboard dari respons API.
 * `basis` memberi tahu UI berapa pegawai yang benar-benar dihitung dibanding
 * total di database (berbeda kalau jumlah pegawai melebihi batas pengambilan).
 */
export function buildSummary({ pegawaiRes, jabatan, mapel }) {
  const items = pegawaiRes.items || [];
  const total = pegawaiRes.pagination?.total ?? items.length;

  const genderSplit = { L: 0, P: 0 };
  let pengajarMapel = 0;
  for (const p of items) {
    if (p.jenis_kelamin === "L") genderSplit.L += 1;
    else if (p.jenis_kelamin === "P") genderSplit.P += 1;
    if (p.mapel) pengajarMapel += 1;
  }

  return {
    stats: {
      totalPegawai: total,
      totalJabatan: jabatan.length,
      totalMapel: mapel.length,
      totalPengajarMapel: pengajarMapel,
    },
    genderSplit,
    recent: newestFirst(items).slice(0, 5),
    basis: { counted: items.length, total },
  };
}