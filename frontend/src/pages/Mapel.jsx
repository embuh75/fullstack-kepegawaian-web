import { useEffect, useMemo, useState, React } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as mapelServices from "../services/mapelService";

import Button from "../components/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Pagination from "../components/ui/Pagination";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import IconButton from "../components/ui/IconButton";
import TableSkeleton from "../components/ui/TableSkeleton";
import KodeNamaFormModal from "../components/ui/KodeNamaFormModal";
import * as Icons from "../components/icons";

const { IconSearch, IconPlus, IconEdit, IconTrash, IconBook, IconX } = Icons;
const { getAllMapel, createMapel, updateMapel, deleteMapel } = mapelServices;

const PER_PAGE = 8;
const MAPEL_FORM = {
  noun: "Mata Pelajaran",
  namaLabel: "Nama Mata Pelajaran",
  namaPlaceholder: "Contoh: Matematika",
  kodePlaceholder: "Contoh: MTK",
  namaMin: 3,
  namaMax: 50,
  kodeMax: 5,
  create: createMapel,
  update: updateMapel,
};

export default function Mapel() {
  const { user } = useAuth();
  const toast = useToast();

  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true); // true hanya untuk muatan pertama
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [formTarget, setFormTarget] = useState(null); // { item: objek | null }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = () => setReloadKey((k) => k + 1);

  // Muat ulang tidak menampilkan skeleton lagi, data lama tetap terlihat sampai
  // data baru tiba. `ignore` mencegah update state setelah komponen dilepas.
  useEffect(() => {
    let ignore = false;
    // oxlint-disable-next-line react/set-state-in-effect
    setError("");

    getAllMapel()
      .then((data) => {
        if (!ignore) setAll(data);
      })
      .catch((err) => {
        if (ignore) return;
        setError(
          err.response?.data?.message || "Gagal memuat data mata pelajaran.",
        );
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
      (m) =>
        (m.nama ?? "").toLowerCase().includes(q) ||
        (m.kode ?? "").toLowerCase().includes(q),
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
      await deleteMapel(deleteTarget.id);
      toast.success("Data mata pelajaran berhasil dihapus.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Gagal menghapus data mata pelajaran.",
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
          icon={IconBook}
          title="Belum ada data mata pelajaran"
          description={
            search
              ? "Tidak ada mapel yang cocok dengan pencarian."
              : "Tambahkan mata pelajaran pertama untuk mulai."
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
                  Nama Mata Pelajaran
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
                  className="group animate-row-in transition-colors hover:bg-amber-50/40"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-700">
                    {item.nama}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="badge bg-amber-50 text-amber-700 transition-transform duration-200 group-hover:scale-105">
                      {item.kode}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <IconButton
                        onClick={() => setFormTarget({ item })}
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
        icon={IconBook}
        iconWrap="bg-amber-50 text-amber-600"
        title="Mata Pelajaran"
        description="Kelola daftar mata pelajaran yang diampu pegawai."
        count={all.length}
        action={
          <Button onClick={() => setFormTarget({ item: null })}>
            <span className="flex items-center gap-2">
              <IconPlus size={17} />
              Tambah Mapel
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
              placeholder="Cari nama atau kode mapel..."
              aria-label="Cari mata pelajaran"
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
          key={formTarget.item?.id ?? "baru"}
          item={formTarget.item}
          existing={all}
          config={MAPEL_FORM}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus mata pelajaran ini?"
        description={
          deleteTarget
            ? `Mapel "${deleteTarget.nama}" akan dihapus permanen. Pegawai yang mengampu mapel ini juga akan ikut terhapus, jadi pastikan tidak ada yang masih memakainya.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
