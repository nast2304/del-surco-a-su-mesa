import Link from "next/link";
import { obtenerSesion } from "@/lib/supabase/server";

export default async function Encabezado() {
  const sesion = await obtenerSesion();
  const rol = sesion?.perfil?.rol;

  return (
    <header className="border-b border-stone-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3 text-sm">
        <Link href="/" className="mr-auto flex items-center gap-2 text-lg font-bold text-surco">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/iconos/logo-96.png" alt="" width={32} height={32} className="rounded-lg" />
          Del surco a su mesa
        </Link>
        <Link href="/catalogo">Catálogo</Link>
        {rol === "productor" && <Link href="/panel">Mi panel</Link>}
        {sesion && <Link href="/solicitudes">Solicitudes</Link>}
        {sesion ? (
          <form action="/auth/salir" method="post">
            <span className="mr-3 text-stone-500">
              {sesion.perfil?.nombre} · {rol}
            </span>
            <button className="rounded border px-3 py-1">Salir</button>
          </form>
        ) : (
          <>
            <Link href="/login">Entrar</Link>
            <Link href="/registro" className="rounded bg-surco px-3 py-1 text-white">
              Registrarme
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
