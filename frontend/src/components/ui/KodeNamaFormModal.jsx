import { useId, useState, React } from "react";
import { useToast } from "../../context/ToastContext";
import Button from "../Button";
import Modal from "./Modal";

/**
 * Form tambah/edit untuk data master yang hanya punya `nama` dan `kode`
 * (Mata Pelajaran, Jabatan). Dirender hanya saat dibutuhkan:
 *   {formTarget && <KodeNamaFormModal key=... />}
 * sehingga state form selalu mulai bersih.
 *
 * item     = null untuk tambah baru, objek untuk edit
 * existing = seluruh daftar (untuk cek kode ganda di sisi klien)
 * config   = {
 *   noun, namaLabel, namaPlaceholder, kodePlaceholder,
 *   namaMin, namaMax, kodeMax, create(payload), update(id, payload)
 * }
 */
export default function KodeNamaFormModal({ item, existing, config, onClose, onSaved }) {
  const {
    noun,
    namaLabel,
    namaPlaceholder,
    kodePlaceholder,
    namaMin,
    namaMax,
    kodeMax,
    create,
    update,
  } = config;

  const toast = useToast();
  const isEdit = Boolean(item);
  const nounLower = noun.toLowerCase();

  const [form, setForm] = useState({ nama: item?.nama ?? "", kode: item?.kode ?? "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const id = useId();
  const namaId = `${id}-nama`;
  const kodeId = `${id}-kode`;
  const namaErrorId = `${id}-nama-error`;
  const kodeErrorId = `${id}-kode-error`;
  const kodeHintId = `${id}-kode-hint`;

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    // Pesan error hilang begitu pengguna mulai memperbaiki field-nya
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  function validate() {
    const errs = {};
    const nama = form.nama.trim();
    const kode = form.kode.trim();

    if (!nama) errs.nama = "Nama wajib diisi.";
    else if (nama.length < namaMin) errs.nama = `Nama minimal ${namaMin} karakter.`;
    else if (nama.length > namaMax) errs.nama = `Nama maksimal ${namaMax} karakter.`;

    if (!kode) {
      errs.kode = "Kode wajib diisi.";
    } else if (kode.length > kodeMax) {
      errs.kode = `Kode maksimal ${kodeMax} karakter.`;
    } else if (
      existing.some(
        (x) => (x.kode ?? "").toUpperCase() === kode.toUpperCase() && x.id !== item?.id,
      )
    ) {
      errs.kode = "Kode sudah dipakai.";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const payload = { nama: form.nama.trim(), kode: form.kode.trim() };
      if (isEdit) {
        await update(item.id, payload);
        toast.success(`Data ${nounLower} berhasil diperbarui.`);
      } else {
        await create(payload);
        toast.success(`Data ${nounLower} berhasil ditambahkan.`);
      }
      onSaved();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === "object") {
        setErrors(apiErrors);
      } else {
        toast.error(err.response?.data?.message || `Gagal menyimpan data ${nounLower}.`);
      }
    } finally {
      setSaving(false);
    }
  }

  // Jangan biarkan modal tertutup (Esc, klik overlay, tombol X) saat proses simpan
  const handleClose = () => {
    if (!saving) onClose();
  };

  return (
    <Modal
      open
      onClose={handleClose}
      title={isEdit ? `Edit ${noun}` : `Tambah ${noun}`}
      description={isEdit ? `Perbarui detail ${nounLower}.` : `Isi detail ${nounLower} baru.`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor={namaId} className="field-label">
            {namaLabel}
          </label>
          <input
            id={namaId}
            type="text"
            value={form.nama}
            onChange={(e) => setField("nama", e.target.value)}
            placeholder={namaPlaceholder}
            aria-invalid={errors.nama ? true : undefined}
            aria-describedby={errors.nama ? namaErrorId : undefined}
            className={`input-field ${errors.nama ? "input-error" : ""}`}
          />
          {errors.nama && (
            <p id={namaErrorId} className="field-error animate-fade-in">
              {errors.nama}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={kodeId} className="field-label">
            Kode
          </label>
          <input
            id={kodeId}
            type="text"
            value={form.kode}
            onChange={(e) => setField("kode", e.target.value.toUpperCase())}
            placeholder={kodePlaceholder}
            maxLength={kodeMax}
            aria-invalid={errors.kode ? true : undefined}
            aria-describedby={errors.kode ? kodeErrorId : kodeHintId}
            className={`input-field ${errors.kode ? "input-error" : ""}`}
          />
          {errors.kode && (
            <p id={kodeErrorId} className="field-error animate-fade-in">
              {errors.kode}
            </p>
          )}
          <p id={kodeHintId} className="mt-1 text-xs text-slate-400">
            Maksimal {kodeMax} karakter, harus unik.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Batal
          </Button>
          <Button type="submit" loading={saving}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}