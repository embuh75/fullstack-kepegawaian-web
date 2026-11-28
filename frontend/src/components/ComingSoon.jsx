import { Link } from "react-router-dom";
import useRipple from "../hooks/useRipple";
import { IconUsers } from "./icons";

export default function ComingSoon({ icon: Icon, title, desc }) {
  const [ripples, addRipple] = useRipple();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">{desc}</p>
      </div>

      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-3xl bg-brand-200/60 [animation-duration:2.4s]" />
          <div className="relative grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Icon className="h-8 w-8" />
          </div>
        </div>
        <p className="mt-6 text-lg font-bold text-slate-900">
          Halaman ini sedang disiapkan
        </p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Fitur tambah, ubah, dan hapus data akan tersedia di sini. Sementara
          itu, kamu bisa melihat data pegawai.
        </p>
        <Link
          to="/pegawai"
          onPointerDown={addRipple}
          className="btn-primary mt-6"
        >
          <IconUsers className="relative h-4 w-4" />
          <span className="relative">Lihat data pegawai</span>
          {ripples}
        </Link>
      </div>
    </div>
  );
}
