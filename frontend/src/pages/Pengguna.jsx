import { useState, React } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getPenggunaList, deletePengguna } from "../services/penggunaService";
import usePagedList from "../hooks/usePagedList";
import Button from "../components/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Pagination from "../components/ui/Pagination";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import { IconSearch, IconPlus, IconUser, IconX } from "../components/icons";
import { PER_PAGE } from "../components/ui/Pengguna/constants";
import PenggunaTable from "../components/ui/Pengguna/PenggunaTable";
import PenggunaFormModal from "../components/ui/Pengguna/PenggunaFormModal";
// Bentuk baris (avatar + dua baris teks + kolom + aksi) sama dengan tabel pegawai
import TableSkeleton from "../components/ui/TableSkeleton";

/** Halaman khusus admin. Non-admin diarahkan pergi sebelum ada request ke API. */
export default function Pengguna() {
  const { user } = useAuth();
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <PenggunaPage currentUserId={user.id} />;
}

function PenggunaPage({ currentUserId }) {
  const toast = useToast();

  const {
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
  } = usePagedList(getPenggunaList, {
    perPage: PER_PAGE,
    errorMessage: "Gagal memuat data pengguna.",
  });

  const [formTarget, setFormTarget] = useState(null); // { pengguna: objek | null }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function handleSaved() {
    setFormTarget(null);
    reload();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    // Pengaman tambahan; tombol hapus sudah disembunyikan untuk akun sendiri
    if (deleteTarget.id === currentUserId) {
      toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    try {
      await deletePengguna(deleteTarget.id);
      toast.success("Pengguna berhasil dihapus.");
      setDeleteTarget(null);
      reloadAfterRemove();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menghapus pengguna.");
    } finally {
      setDeleting(false);
    }
  }

  let content;
  if (loading) {
    content = <TableSkeleton />;
  } else if (error) {
    content = <div className="animate-shake p-6 text-sm text-red-600">{error}</div>;
  } else if (items.length === 0) {
    content = (
      <div className="animate-pop-in">
        <EmptyState
          icon={IconUser}
          title="Belum ada data pengguna"
          description={
            search
              ? "Tidak ada pengguna yang cocok dengan pencarian."
              : "Tambahkan pengguna pertama untuk mulai."
          }
        />
      </div>
    );
  } else {
    content = (
      <>
        <PenggunaTable
          items={items}
          page={page}
          currentUserId={currentUserId}
          onEdit={(pengguna) => setFormTarget({ pengguna })}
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
        icon={IconUser}
        title="Manajemen Pengguna"
        description="Kelola akun yang dapat masuk ke sistem."
        count={pagination?.total}
        action={
          <Button onClick={() => setFormTarget({ pengguna: null })}>
            <span className="flex items-center gap-2">
              <IconPlus size={17} />
              Tambah Pengguna
            </span>
          </Button>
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
              placeholder="Cari nama atau email..."
              aria-label="Cari pengguna"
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
        <PenggunaFormModal
          key={formTarget.pengguna?.id ?? "baru"}
          pengguna={formTarget.pengguna}
          isSelf={formTarget.pengguna?.id === currentUserId}
          onClose={() => setFormTarget(null)}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus pengguna ini?"
        description={
          deleteTarget
            ? `Akun "${deleteTarget.nama}" (${deleteTarget.email}) akan dihapus permanen dan tidak bisa masuk lagi.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}