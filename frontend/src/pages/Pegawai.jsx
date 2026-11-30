import { useEffect, useMemo, useState, React } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  getPegawaiList,
  getPegawaiById,
  deletePegawai,
} from "../services/pegawaiService";
import { getAllJabatan } from "../services/jabatanService";
import { getAllMapel } from "../services/mapelService";
import Button from "../components/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Pagination from "../components/ui/Pagination";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import { IconSearch, IconPlus, IconUsers, IconX } from "../components/icons";
import { PER_PAGE } from "../components/ui/Pegawai/constants";
import PegawaiTable from "../components/ui/Pegawai/PegawaiTable";
import PegawaiTableSkeleton from "../components/ui/Pegawai/PegawaiTabelSkeleton";
import PegawaiFormModal from "../components/ui/Pegawai/PegawaiFromModal";
import PegawaiDetailModal from "../components/ui/Pegawai/PegawaiDetailModal";

const toNameMap = (list) => Object.fromEntries(list.map((x) => [x.id, x.nama]));

export default function Pegawai() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === "admin";

  // --- Daftar, pencarian, paginasi ---
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --- Opsi dropdown ---
  const [jabatanOptions, setJabatanOptions] = useState([]);
  const [mapelOptions, setMapelOptions] = useState([]);

  // --- Modal ---
  const [formTarget, setFormTarget] = useState(null); // { pegawai: objek | null }
  const [detail, setDetail] = useState(null); // { data, loading }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = () => setReloadKey((k) => k + 1);

  // Debounce pencarian supaya tidak memanggil API di setiap ketikan
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Ambil daftar. `ignore` mencegah respons lama menimpa respons yang lebih baru
  // (mengetik cepat atau pindah halaman berulang).
  useEffect(() => {
    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true);
    setError("");

    getPegawaiList({ page, per_page: PER_PAGE, search })
      .then((data) => {
        if (ignore) return;
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.response?.data?.message || "Gagal memuat data pegawai.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, reloadKey]);

  useEffect(() => {
    getAllJabatan()
      .then(setJabatanOptions)
      .catch(() => toast.error("Daftar jabatan gagal dimuat."));
    getAllMapel()
      .then(setMapelOptions)
      .catch(() => toast.error("Daftar mata pelajaran gagal dimuat."));
    // Sengaja hanya sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const jabatanMap = useMemo(() => toNameMap(jabatanOptions), [jabatanOptions]);
  const mapelMap = useMemo(() => toNameMap(mapelOptions), [mapelOptions]);

  // Tombol hapus pencarian langsung memuat ulang, tanpa menunggu debounce
  function clearSearch() {
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  // --- Aksi ---
  function openCreate() {
    setFormTarget({ pegawai: null });
  }

  // Data di tabel bisa berupa data ringkas, jadi ambil data lengkapnya dulu.
  // Kalau tidak, field yang tidak ada di list tampil kosong di form dan
  // ikut tersimpan kosong.
  async function openEdit(item) {
    try {
      const fresh = await getPegawaiById(item.id);
      setFormTarget({ pegawai: fresh });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal memuat data pegawai.");
    }
  }

  async function openDetail(item) {
    setDetail({ data: item, loading: true });
    try {
      const fresh = await getPegawaiById(item.id);
      // Abaikan jika sementara itu pengguna membuka detail pegawai lain
      setDetail((cur) => (cur?.data.id === item.id ? { data: fresh, loading: false } : cur));
    } catch {
      // Tetap tampilkan data ringkas dari list
      setDetail((cur) => (cur?.data.id === item.id ? { ...cur, loading: false } : cur));
    }
  }

  function handleSaved() {
    setFormTarget(null);
    reload();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePegawai(deleteTarget.id);
      toast.success("Data pegawai berhasil dihapus.");
      setDeleteTarget(null);
      // Kalau yang dihapus item terakhir di halaman ini, mundur satu halaman
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
      else reload();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus data pegawai.");
    } finally {
      setDeleting(false);
    }
  }

  // --- Isi kartu daftar ---
  let content;
  if (loading) {
    content = <PegawaiTableSkeleton />;
  } else if (error) {
    content = <div className="animate-shake p-6 text-sm text-red-600">{error}</div>;
  } else if (items.length === 0) {
    content = (
      <div className="animate-pop-in">
        <EmptyState
          icon={IconUsers}
          title="Belum ada data pegawai"
          description={
            search
              ? "Tidak ada pegawai yang cocok dengan pencarian."
              : "Tambahkan pegawai pertama untuk mulai."
          }
        />
      </div>
    );
  } else {
    content = (
      <>
        <PegawaiTable
          items={items}
          page={page}
          isAdmin={isAdmin}
          onDetail={openDetail}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
        {pagination && (
          <Pagination
            page={pagination.current_page}
            lastPage={pagination.last_page}
            hasMore={pagination.has_more}
            total={pagination.total}
            perPage={pagination.per_page}
            onChange={setPage}
          />
        )}
      </>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        icon={IconUsers}
        title="Data Pegawai"
        description="Kelola data guru dan tenaga kependidikan."
        count={pagination?.total}
        action={
          isAdmin && (
            <Button onClick={openCreate}>
              <span className="flex items-center gap-2">
                <IconPlus size={17} />
                Tambah Pegawai
              </span>
            </Button>
          )
        }
      />

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="group relative max-w-sm">
            <IconSearch
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
            />
            <input
              type="text"
              placeholder="Cari nama, jabatan, atau mapel..."
              aria-label="Cari pegawai"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input-field !pl-9 !pr-9 !py-2 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                className="pressable absolute right-1.5 top-1/2 -translate-y-1/2 animate-pop-in rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Hapus pencarian"
              >
                <IconX size={14} />
              </button>
            )}
          </div>
        </div>
        {content}
      </div>

      {formTarget && (
        <PegawaiFormModal
          key={formTarget.pegawai?.id ?? "baru"}
          pegawai={formTarget.pegawai}
          jabatanOptions={jabatanOptions}
          mapelOptions={mapelOptions}
          onClose={() => setFormTarget(null)}
          onSaved={handleSaved}
        />
      )}

      <PegawaiDetailModal
        detail={detail}
        jabatanMap={jabatanMap}
        mapelMap={mapelMap}
        onClose={() => setDetail(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus data pegawai ini?"
        description={
          deleteTarget
            ? `Data pegawai "${deleteTarget.nama}" akan dihapus permanen beserta foto yang terkait.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}