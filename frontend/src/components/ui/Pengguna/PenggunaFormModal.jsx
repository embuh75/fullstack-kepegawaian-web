import { useState, React } from "react";
import { useToast } from "../../../context/ToastContext";
import { createPengguna, updatePengguna } from "../../../services/penggunaService";
import Button from "../../Button";
import Modal from "../Modal";
import FotoPicker from "./FotoPicker";
import { IconUser, IconShield } from "../../icons";
import { Field, FormSection } from "../Pegawai/FormParts"; // komponen form umum
import { PASSWORD_MIN } from "./constants";
import { buildPayload, penggunaToForm, validatePengguna } from "./utils";

/**
 * Dirender hanya saat dibutuhkan (`{target && <PenggunaFormModal key=... />}`),
 * jadi state form otomatis mulai bersih setiap kali modal dibuka.
 * `pengguna` = null untuk tambah baru. `isSelf` = akun yang sedang login
 * (peran tidak boleh diubah, supaya admin tidak mengunci dirinya sendiri).
 */
export default function PenggunaFormModal({ pengguna, isSelf = false, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(pengguna);

  const [form, setForm] = useState(() => penggunaToForm(pengguna));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [fotoFile, setFotoFile] = useState(null);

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

  async function handleSubmit(e) {
    e.preventDefault();

    const errs = validatePengguna(form, { isEdit });
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.warning("Periksa kembali data yang diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(form);
      if (isEdit) {
        await updatePengguna(pengguna.id, payload, fotoFile);
        toast.success("Data pengguna berhasil diperbarui.");
      } else {
        await createPengguna(payload, fotoFile);
        toast.success("Pengguna berhasil ditambahkan.");
      }
      onSaved();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && typeof apiErrors === "object") {
        setErrors((prev) => ({ ...prev, ...apiErrors }));
        toast.error("Validasi gagal. Periksa kembali form.");
      } else {
        toast.error(err.response?.data?.message || "Gagal menyimpan data pengguna.");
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
      title={isEdit ? "Edit Pengguna" : "Tambah Pengguna"}
      description={isEdit ? "Perbarui informasi akun pengguna." : "Buat akun pengguna baru."}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <FotoPicker initialUrl={pengguna?.foto?.path ?? null} onChange={setFotoFile} />

        <FormSection icon={IconUser} title="Data Akun" delay={0}>
          <Field label="Nama Lengkap" error={errors.nama} className="sm:col-span-2">
            <input
              type="text"
              autoComplete="name"
              {...bind("nama")}
              className={inputClass("nama")}
              placeholder="Nama lengkap pengguna"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              autoComplete="off"
              {...bind("email")}
              className={inputClass("email")}
              placeholder="nama@email.com"
            />
          </Field>
          <Field label="Nomor WhatsApp" error={errors.whatsapp} hint="Opsional">
            <input
              type="tel"
              autoComplete="off"
              {...bind("whatsapp")}
              className={inputClass("whatsapp")}
              placeholder="081234567890"
            />
          </Field>
        </FormSection>

        <FormSection icon={IconShield} title="Keamanan" delay={80}>
          <Field
            label="Password"
            error={errors.password}
            hint={isEdit ? "Kosongkan jika tidak diganti" : undefined}
            className="sm:col-span-2"
          >
            <input
              type="password"
              autoComplete="new-password"
              {...bind("password")}
              className={inputClass("password")}
              placeholder={`Minimal ${PASSWORD_MIN} karakter`}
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