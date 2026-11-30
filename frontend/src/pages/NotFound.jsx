import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-whit">
      <section className="flex min-h-screen items-center justify-center bg-white">
        <div className="mx-auto max-w-screen-xl px-4 py-8 lg:px-6 lg:py-16">
          <div className="mx-auto max-w-screen-sm text-center">
            <h1 className="mb-4 text-7xl font-extrabold tracking-tight text-biru-600 lg:text-9xl">
              404
            </h1>

            <p className="mb-4 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Halaman Tidak Ditemukan.
            </p>

            <p className="mb-4 text-lg font-light text-gray-500">
              Maaf, halaman yang Anda cari tidak dapat ditemukan.
              Silakan kembali ke dashboard untuk melanjutkan.
            </p>

            <a
              onClick={() => navigate("/dashboard", { replace: true })}
              className="my-4 inline-flex rounded-lg bg-biru-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-biru-800 focus:outline-none focus:ring-4 focus:ring-biru-300 dark:focus:ring-biru-900"
            >
              Kembali ke Dashboard
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
