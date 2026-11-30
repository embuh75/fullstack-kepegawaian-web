import { createContext, useContext, useState } from "react";
import {
  login as loginService,
  logout as logoutService,
  getMe,
  update,
} from "../services/authService";

const AuthContext = createContext(null);

const USER_KEY = "user";

// Ambil user dari localStorage
function getCachedUser() {
  if (!localStorage.getItem("token")) {
    localStorage.removeItem(USER_KEY);
    return null;
  }

  try {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCachedUser);

  // Update React state sekaligus localStorage
  function saveUser(userData) {
    setUser(userData);

    if (userData) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  // Fetch ulang data user dari server
  async function refreshUser() {
    if (!localStorage.getItem("token")) {
      saveUser(null);
      return null;
    }

    const userData = await getMe();

    saveUser(userData);

    return userData;
  }

  // Login
  async function login(email, password) {
    const { token } = await loginService(email, password);

    localStorage.setItem("token", token);

    // Hapus cache user sebelumnya
    saveUser(null);

    try {
      // Ambil user terbaru dari getMe
      return await refreshUser();
    } catch (error) {
      localStorage.removeItem("token");
      saveUser(null);
      throw error;
    }
  }

  // Update User
  async function updateUser(body) {
    try {
      await update(body);
      await refreshUser();
    } 
    catch (error) {
      throw error.response.data;
    }
  }

  // Logout
  async function logout() {
    try {
      await logoutService();
    } finally {
      saveUser(null);
    }
  }

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    updateUser,
  };

  return (
    // oxlint-disable-next-line react/react-in-jsx-scope react/jsx-no-constructed-context-values
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  }

  return ctx;
}
