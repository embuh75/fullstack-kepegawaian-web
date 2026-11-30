import api from "./api";

// Bentuk respons API: { success, message, data }
const unwrap = (res) => res.data.data;

function toFormData(payload, fotoFile) {
  const fd = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) fd.append(key, value);
  });
  if (fotoFile) fd.append("foto", fotoFile);
  return fd;
}

/** Mengembalikan { items, pagination }. */
export async function getPenggunaList({ page = 1, per_page = 10, search = "" } = {}) {
  const res = await api.get("/users", {
    params: { page, per_page, search: search || undefined },
  });
  return unwrap(res);
}

export async function createPengguna(payload, fotoFile) {
  const res = await api.post("/user", toFormData(payload, fotoFile));
  return unwrap(res);
}

export async function updatePengguna(id, payload, fotoFile) {
  const fd = toFormData(payload, fotoFile);
  const res = await api.patch(`/user/${id}`, fd);
  return unwrap(res);
}

export async function deletePengguna(id) {
  const res = await api.delete(`/user/${id}`);
  return unwrap(res);
}