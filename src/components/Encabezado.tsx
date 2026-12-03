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

  const enlace = "whitespace-nowrap rounded-xl px-3 py-2 font-bold text-[#e6f2e8] transition hover:bg-white/10 hover:text-white";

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
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[rgb(8_40_26/0.92)] text-sm text-white backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto max-w-6xl px-4">
        {/* Renglón principal: nunca se divide; si no cabe, se recorta el nombre de la app */}
        <div className="flex min-h-16 items-center gap-2 py-2 sm:gap-3">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 font-titulo font-bold text-white">
            {/* Brote: tallo blanco y hojas color barro */}
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden className="shrink-0 drop-shadow-[0_0_8px_rgb(242_177_52/0.55)]">
              <path d="M14 26V12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
              <path d="M14 14C14 7 9 4 3 4c0 7 5 10 11 10zM14 12c0-6 4-9 11-9 0 6-4 9-11 9z" fill="#f3a35c" />
            </svg>
            <span className="truncate text-base sm:text-[19px]">Del surco a su mesa</span>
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
                <Link href="/registro" className="boton-naranja whitespace-nowrap rounded-xl px-3 py-2 font-bold sm:px-4">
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
