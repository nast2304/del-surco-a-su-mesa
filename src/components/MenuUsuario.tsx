"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Círculo con la inicial del usuario; al tocarlo abre un menú con sus datos, "Mi perfil" y "Salir"
export default function MenuUsuario({ nombre, rol, correo }: { nombre: string; rol: string; correo: string }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const ruta = usePathname();
  const primerNombre = nombre.split(" ")[0];

  // Se cierra al cambiar de página, al tocar fuera o con Escape
  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent | TouchEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("touchstart", fuera);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("touchstart", fuera);
      document.removeEventListener("keydown", escape);
    };
  }, [abierto]);

  const opcion = "block w-full rounded px-3 py-2 text-left text-stone-700 hover:bg-surco-claro hover:text-surco";

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label={`Menú de ${nombre}`}
        className="flex items-center gap-2 rounded-full p-0.5 text-stone-500 hover:text-surco"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surco-claro font-semibold text-surco ring-1 ring-surco/30">
          {primerNombre.charAt(0).toUpperCase() || "?"}
        </span>
        <span className="hidden md:inline">
          {primerNombre} · {rol}
        </span>
        <span aria-hidden className="text-xs">▾</span>
      </button>

      {abierto && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-60 rounded-lg border border-stone-200 bg-white p-1 text-sm shadow-lg"
        >
          <div className="border-b border-stone-100 px-3 py-2">
            <p className="truncate font-semibold text-stone-900">{nombre}</p>
            <p className="truncate text-xs text-stone-500">{correo}</p>
            <p className="mt-1 inline-block rounded bg-surco-claro px-2 py-0.5 text-xs capitalize text-surco">{rol}</p>
          </div>
          <Link href="/perfil" role="menuitem" className={opcion + " mt-1"}>
            👤 Mi perfil y datos personales
          </Link>
          {rol === "productor" && (
            <Link href="/panel" role="menuitem" className={opcion}>
              🌽 Mi panel
            </Link>
          )}
          <Link href="/solicitudes" role="menuitem" className={opcion}>
            📋 Solicitudes
          </Link>
          <form action="/auth/salir" method="post" className="mt-1 border-t border-stone-100 pt-1">
            <button role="menuitem" className={opcion + " text-red-600"}>
              ↩ Salir
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
