import { useEffect, useRef, useState, React } from "react";
import { useToast } from "../../../context/ToastContext";
import { createPegawai, updatePegawai } from "../../../services/pegawaiService";
import Button from "../../Button";
import Modal from "../Modal";
import {
  IconUpload,
  IconIdCard,
  IconPhone,
  IconGraduationCap,
  IconBriefcase,
  IconUser,
} from "../../icons";
import {
  FOTO_ALLOWED_TYPES,
  FOTO_MAX_BYTES,
  PENDIDIKAN_OPTIONS,
  STATUS_LABEL,
} from "./constants";
import { pegawaiToForm, validatePegawai } from "./utils";
import { Field, FormSection } from "./FormParts";

/**
 * Dirender hanya saat dibutuhkan (`{target && <PegawaiFormModal key=... />}`),
 * jadi state form otomatis mulai bersih setiap kali modal dibuka.
 * `pegawai` = null untuk tambah baru, objek lengkap untuk edit.
 */
export default function PegawaiFormModal({
  pegawai,
  jabatanOptions,
  mapelOptions,
  onClose,
  onSaved,
}) {
  const toast = useToast();
  const isEdit = Boolean(pegawai);

  const [form, setForm] = useState(() => pegawaiToForm(pegawai));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(pegawai?.foto?.path || null);

  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Bebaskan memori blob pratinjau saat modal ditutup
  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    // Pesan error hilang begitu pengguna mulai memperbaiki field-nya
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setField(name, e.target.value),
  });

  const inputClass = (name) =>
    errors[name] ? "input-field input-error" : "input-field";

  const pickFoto = () => fileInputRef.current?.click();

  function handleFotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!FOTO_ALLOWED_TYPES.includes(file.type)) {
      toast.error("Format foto harus JPG, PNG, WEBP, atau GIF.");
      e.target.value = "";
      return;
    }
    if (file.size > FOTO_MAX_BYTES) {
      toast.error("Ukuran foto maksimal 1MB.");
      e.target.value = "";
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = URL.createObjectURL(file);
    setFotoFile(file);
    setFotoPreview(objectUrlRef.current);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errs = validatePegawai(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning("Periksa kembali data yang diisi.");
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updatePegawai(pegawai.id, form, fotoFile);
        toast.success("Data pegawai berhasil diperbarui.");
      } else {
        await createPegawai(form, fotoFile);
        toast.success("Data pegawai berhasil ditambahkan.");
      }
      onSaved();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === "object") {
        setErrors((prev) => ({ ...prev, ...apiErrors }));
        toast.error("Validasi gagal. Periksa kembali form.");
      } else {
        toast.error(
          err.response?.data?.message || "Gagal menyimpan data pegawai.",
        );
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
      title={isEdit ? "Edit Data Pegawai" : "Tambah Pegawai"}
      description={isEdit ? "Perbarui informasi pegawai." : "Lengkapi data pegawai baru."}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Foto. Kotak pratinjau hanya kemudahan untuk mouse; akses keyboard lewat tombol di sebelahnya */}
        <div className="flex items-center gap-4">
          <div
            role="presentation"
            onClick={pickFoto}
            className="group/foto flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-slate-100 ring-2 ring-transparent transition-all duration-200 hover:ring-brand-300 active:scale-95"
          >
            {fotoPreview ? (
              <img
                key={fotoPreview}
                src={fotoPreview}
                alt="Pratinjau foto pegawai"
                className="h-full w-full animate-pop-in object-cover transition-transform duration-300 group-hover/foto:scale-105"
              />
            ) : (
              <IconUser
                size={28}
                className="text-slate-300 transition-colors group-hover/foto:text-brand-400"
              />
            )}
          </div>
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={pickFoto}
              className="!py-2 text-xs"
            >
              <span className="flex items-center gap-2">
                <IconUpload size={14} />
                {fotoPreview ? "Ganti Foto" : "Unggah Foto"}
              </span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept={FOTO_ALLOWED_TYPES.join(",")}
              onChange={handleFotoChange}
              className="hidden"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              JPG, PNG, WEBP, atau GIF. Maks 1MB.
            </p>
          </div>
        </div>

        {/* Data Diri */}
        <FormSection icon={IconIdCard} title="Data Diri" delay={0}>
          <Field label="Nama Lengkap" error={errors.nama} className="sm:col-span-2">
            <input
              type="text"
              {...bind("nama")}
              className={inputClass("nama")}
              placeholder="Nama lengkap pegawai"
            />
          </Field>
          <Field label="Nomor KTP" error={errors.nomor_ktp}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={16}
              {...bind("nomor_ktp")}
              onChange={(e) => setField("nomor_ktp", e.target.value.replace(/\D/g, ""))}
              className={inputClass("nomor_ktp")}
              placeholder="16 digit NIK"
            />
          </Field>
          <Field label="Nomor NBM" error={errors.nomor_nbm} hint="Opsional">
            <input type="text" {...bind("nomor_nbm")} className={inputClass("nomor_nbm")} />
          </Field>
          <Field label="Tempat Lahir" error={errors.tempat_lahir}>
            <input
              type="text"
              {...bind("tempat_lahir")}
              className={inputClass("tempat_lahir")}
            />
          </Field>
          <Field label="Tanggal Lahir" error={errors.tanggal_lahir}>
            <input
              type="date"
              {...bind("tanggal_lahir")}
              className={inputClass("tanggal_lahir")}
            />
          </Field>
          <Field label="Jenis Kelamin">
            <select {...bind("jenis_kelamin")} className="input-field">
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </Field>
          <Field label="Status Pernikahan">
            <select {...bind("status")} className="input-field">
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Alamat Rumah" error={errors.alamat_rumah} className="sm:col-span-2">
            <textarea
              rows={2}
              maxLength={150}
              {...bind("alamat_rumah")}
              className={`${inputClass("alamat_rumah")} resize-none`}
            />
          </Field>
        </FormSection>

        {/* Kontak */}
        <FormSection icon={IconPhone} title="Kontak" delay={80}>
          <Field label="Nomor Telepon/WA" error={errors.nomor_telephone}>
            <input
              type="text"
              {...bind("nomor_telephone")}
              className={inputClass("nomor_telephone")}
              placeholder="081234567890"
            />
          </Field>
          <Field label="Kontak Darurat" error={errors.kontak_darurat} hint="Opsional">
            <input
              type="text"
              {...bind("kontak_darurat")}
              className={inputClass("kontak_darurat")}
              placeholder="081234567890"
            />
          </Field>
          <Field
            label="Email"
            error={errors.alamat_email}
            hint="Opsional"
            className="sm:col-span-2"
          >
            <input
              type="email"
              {...bind("alamat_email")}
              className={inputClass("alamat_email")}
              placeholder="nama@email.com"
            />
          </Field>
        </FormSection>

        {/* Pendidikan */}
        <FormSection icon={IconGraduationCap} title="Pendidikan" optional delay={160}>
          <Field label="Pendidikan Terakhir" hint="Opsional">
            <select {...bind("pendidikan_terakhir")} className="input-field">
              <option value="">— Pilih —</option>
              {PENDIDIKAN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tahun Lulus" error={errors.tahun_lulus} hint="Opsional">
            <input
              type="number"
              min={1970}
              // oxlint-disable-next-line react/purity
              max={new Date().getFullYear()}
              {...bind("tahun_lulus")}
              className={inputClass("tahun_lulus")}
            />
          </Field>
          <Field label="Nama Kampus/Sekolah" hint="Opsional">
            <input type="text" {...bind("nama_kampus")} className="input-field" />
          </Field>
          <Field label="Jurusan" hint="Opsional">
            <input type="text" {...bind("jurusan")} className="input-field" />
          </Field>
        </FormSection>

        {/* Kepegawaian */}
        <FormSection icon={IconBriefcase} title="Kepegawaian" delay={240}>
          <Field label="Jabatan" error={errors.jabatan}>
            <select {...bind("jabatan")} className={inputClass("jabatan")}>
              <option value="">— Pilih Jabatan —</option>
              {jabatanOptions.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mata Pelajaran Diampu" hint="Opsional, khusus guru">
            <select {...bind("mapel")} className="input-field">
              <option value="">— Tidak Ada —</option>
              {mapelOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Nomor BPJS"
            error={errors.nomor_bpjs}
            hint="Opsional"
            className="sm:col-span-2"
          >
            <input
              type="text"
              {...bind("nomor_bpjs")}
              className={inputClass("nomor_bpjs")}
            />
          </Field>
        </FormSection>

        {/* Tombol menempel di bawah area scroll. Margin negatif menyesuaikan padding body <Modal>. */}
        <div className="sticky -bottom-4 z-10 -mx-4 -mb-4 flex justify-end gap-2 border-t border-slate-100 bg-white px-4 py-4 sm:-bottom-5 sm:-mx-6 sm:-mb-5 sm:px-6">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Batal
          </Button>
          <Button type="submit" loading={saving}>
            Simpan Data
          </Button>
        </div>
      </form>
    </Modal>
  );
}