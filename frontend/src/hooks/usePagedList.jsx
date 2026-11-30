import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Daftar dengan pencarian (debounce), paginasi di server, dan muat ulang.
 *
 * fetcher({ page, per_page, search }) harus mengembalikan { items, pagination }.
 * Respons lama tidak akan menimpa respons yang lebih baru (mengetik cepat,
 * pindah halaman berulang).
 */
export default function usePagedList(
  fetcher,
  { perPage = 10, debounceMs = 400, errorMessage = "Gagal memuat data." } = {},
) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Simpan fetcher terbaru di ref supaya efek fetch tidak berulang
  // hanya karena fungsi `fetcher` dibuat ulang setiap render.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  // Debounce pencarian supaya tidak memanggil API di setiap ketikan
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, debounceMs);
    return () => clearTimeout(t);
  }, [searchInput, debounceMs]);

  useEffect(() => {
    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    setError("");

    fetcherRef
      .current({ page, per_page: perPage, search })
      .then((data) => {
        if (ignore) return;
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.response?.data?.message || errorMessage);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, perPage, reloadKey, errorMessage]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Tombol hapus pencarian langsung memuat ulang, tanpa menunggu debounce
  const clearSearch = useCallback(() => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  }, []);

  // Panggil setelah menghapus satu item: kalau itu item terakhir di halaman
  // ini, mundur satu halaman supaya tidak mendarat di halaman kosong.
  const reloadAfterRemove = useCallback(() => {
    if (items.length === 1 && page > 1) setPage((p) => p - 1);
    else setReloadKey((k) => k + 1);
  }, [items.length, page]);

  return {
    items,
    pagination,
    page,
    setPage,
    search,
    searchInput,
    setSearchInput,
    clearSearch,
    loading,
    error,
    reload,
    reloadAfterRemove,
  };
}