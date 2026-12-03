import Link from "next/link";
import { obtenerSesion } from "@/lib/supabase/server";
import MenuUsuario from "@/components/MenuUsuario";

// Celular: 2 renglones → [logo · nombre ..... cuenta] / [Catálogo · Mi panel · Solicitudes]
// Escritorio (sm+): 1 renglón → [logo · nombre ..... enlaces · cuenta]
export default async function Encabezado() {
  const sesion = await obtenerSesion();
  const perfil = sesion?.perfil;
  const rol = perfil?.rol;
  const nombre = perfil?.nombre ?? "";

  const enlace = "whitespace-nowrap rounded-lg px-2.5 py-1.5 font-medium text-stone-700 transition hover:bg-surco-claro hover:text-surco";

  const enlaces = (
    <>
      <Link href="/catalogo" className={enlace}>
        Catálogo
      </Link>
      {rol === "productor" && (
        <Link href="/panel" className={enlace}>
          Mi panel
        </Link>
      )}
      {sesion && (
        <Link href="/solicitudes" className={enlace}>
          Solicitudes
        </Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 text-sm shadow-sm backdrop-blur">
      <div className="mx-auto max-w-5xl px-4">
        {/* Renglón principal: nunca se divide; si no cabe, se recorta el nombre de la app */}
        <div className="flex items-center gap-2 py-2 sm:gap-3">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2 font-bold text-surco">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/iconos/logo-96.png" alt="" width={32} height={32} className="shrink-0 rounded-lg" />
            <span className="truncate text-[15px] tracking-tight sm:text-lg sm:tracking-normal">Del surco a su mesa</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-1 sm:flex">
            {enlaces}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {sesion ? (
              <MenuUsuario nombre={nombre} rol={rol ?? ""} correo={sesion.user.email ?? ""} />
            ) : (
              <>
                <Link href="/login" className={enlace}>
                  Entrar
                </Link>
                <Link href="/registro" className="whitespace-nowrap rounded-lg bg-surco px-2.5 py-1.5 font-semibold text-white shadow-sm transition hover:bg-surco-oscuro sm:px-3">
                  Registrarme
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Celular: enlaces en su propio renglón */}
        <nav aria-label="Principal" className="-mx-2 flex gap-1 overflow-x-auto pb-2 sm:hidden">
          {enlaces}
        </nav>
      </div>
    </header>
  );
}
