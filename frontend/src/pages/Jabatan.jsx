import { useEffect, useMemo, useState, React } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as jabatanService from "../services/jabatanService";

import Button from "../components/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Pagination from "../components/ui/Pagination";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import IconButton from "../components/ui/IconButton";
import TableSkeleton from "../components/ui/TableSkeleton";
import KodeNamaFormModal from "../components/ui/KodeNamaFormModal";
import * as Icons from "../components/icons";

const { getAllJabatan, createJabatan, updateJabatan, deleteJabatan } = jabatanService;
const { IconSearch, IconPlus, IconEdit, IconTrash, IconBriefcase, IconX } = Icons;

const PER_PAGE = 8;

// Samakan batas ini dengan aturan validasi di backend.
const JABATAN_FORM = {
  noun: "Jabatan",
  namaLabel: "Nama Jabatan",
  namaPlaceholder: "Contoh: Guru Mata Pelajaran",
  kodePlaceholder: "Contoh: GMP",
  namaMin: 3,
  namaMax: 100,
  kodeMax: 5,
  create: createJabatan,
  update: updateJabatan,
};

export default function Jabatan() {
  const { user } = useAuth();
  const toast = useToast();

  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true); // true hanya untuk muatan pertama
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [formTarget, setFormTarget] = useState(null); // { jabatan: objek | null }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = () => setReloadKey((k) => k + 1);

  // Muat ulang tidak menampilkan skeleton lagi, data lama tetap terlihat sampai
  // data baru tiba. `ignore` mencegah update state setelah komponen dilepas.
  useEffect(() => {
    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setError("");

    getAllJabatan()
      .then((data) => {
        if (!ignore) setAll(data);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.response?.data?.message || "Gagal memuat data jabatan.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (j) =>
        (j.nama ?? "").toLowerCase().includes(q) ||
        (j.kode ?? "").toLowerCase().includes(q),
    );
  }, [all, search]);

  // Batasi halaman aktif, supaya menghapus item terakhir di halaman terakhir
  // tidak meninggalkan tabel kosong.
  const lastPage = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, lastPage);
  const paged = filtered.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE,
  );

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteJabatan(deleteTarget.id);
      toast.success("Data jabatan berhasil dihapus.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Gagal menghapus data jabatan.",
      );
    } finally {
      setDeleting(false);
    }
  }

  let content;
  if (loading) {
    content = <TableSkeleton withActions={true} />;
  } else if (error) {
    content = (
      <div className="animate-shake p-6 text-sm text-red-600">{error}</div>
    );
  } else if (filtered.length === 0) {
    content = (
      <div className="animate-pop-in">
        <EmptyState
          icon={IconBriefcase}
          title="Belum ada data jabatan"
          description={
            search
              ? "Tidak ada jabatan yang cocok dengan pencarian."
              : "Tambahkan jabatan pertama untuk mulai."
          }
        />
      </div>
    );
  } else {
    content = (
      <>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-400">
                <th scope="col" className="px-5 py-3 font-semibold">
                  Nama Jabatan
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Kode
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((item, i) => (
                <tr
                  key={`${item.id}-${currentPage}`}
                  className="group animate-row-in transition-colors hover:bg-brand-50/40"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-700">
                    {item.nama}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="badge bg-brand-50 text-brand-700 transition-transform duration-200 group-hover:scale-105">
                      {item.kode}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <IconButton
                        onClick={() => setFormTarget({ jabatan: item })}
                        label={`Edit ${item.nama}`}
                        className="hover:bg-brand-50 hover:text-brand-600"
                      >
                        <IconEdit size={16} />
                      </IconButton>
                      <IconButton
                        onClick={() => setDeleteTarget(item)}
                        label={`Hapus ${item.nama}`}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <IconTrash size={16} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={currentPage}
          lastPage={lastPage}
          total={filtered.length}
          perPage={PER_PAGE}
          onChange={setPage}
        />
      </>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        icon={IconBriefcase}
        title="Data Jabatan"
        description="Kelola daftar jabatan pegawai di sekolah."
        count={all.length}
        action={
          <Button onClick={() => setFormTarget({ jabatan: null })}>
            <span className="flex items-center gap-2">
              <IconPlus size={17} />
              Tambah Jabatan
            </span>
          </Button>
        }
      />

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="group relative max-w-xs">
            <IconSearch
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-500"
            />
            <input
              type="text"
              placeholder="Cari nama atau kode jabatan..."
              aria-label="Cari jabatan"
              value={search}
              onChange={(e) => updateSearch(e.target.value)}
              className="input-field !pl-9 !pr-9 !py-2 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => updateSearch("")}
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
        <KodeNamaFormModal
          key={formTarget.jabatan?.id ?? "baru"}
          item={formTarget.jabatan}
          existing={all}
          config={JABATAN_FORM}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus jabatan ini?"
        description={
          deleteTarget
            ? `Jabatan "${deleteTarget.nama}" akan dihapus permanen. Pegawai dengan jabatan ini juga akan ikut terhapus.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
