import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

// pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jabatan from "./pages/Jabatan";
import Mapel from "./pages/Mapel";
import Pegawai from "./pages/Pegawai";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Pengguna from "./pages/Pengguna";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/jabatan" element={<Jabatan />} />
                <Route path="/mapel" element={<Mapel />} />
                <Route path="/pegawai" element={<Pegawai />} />
                <Route path="/pengguna" element={<Pengguna />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            <Route path="/*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
