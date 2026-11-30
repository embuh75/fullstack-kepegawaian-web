export const PER_PAGE = 10;
export const NAMA_MIN = 3; // "FUN" lolos; samakan dengan aturan backend
export const PASSWORD_MIN = 8;

export const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];
export const ROLE_LABEL = { admin: "Admin", user: "User" };

export const EMPTY_FORM = {
  nama: "",
  email: "",
  whatsapp: "",
  role: "user",
  password: "",
  confirm_password: "",
};