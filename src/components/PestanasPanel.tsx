"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Menús del panel del productor
export default function PestanasPanel({ totalProductos }: { totalProductos: number }) {
  const ruta = usePathname();
  const pestanas = [
    // "Editar" pertenece a "Mis productos"
    { href: "/panel", texto: `Mis productos (${totalProductos})`, activa: ruta === "/panel" || ruta.startsWith("/panel/editar") },
    { href: "/panel/nuevo", texto: "+ Agregar producto", activa: ruta === "/panel/nuevo" },
  ];

  return (
    <nav aria-label="Menú del panel" className="grid grid-cols-2 gap-1 rounded-2xl bg-[#e6eee6] p-1.5 text-sm font-extrabold">
      {pestanas.map((p) => (
        <Link
          key={p.href}
          href={p.href}
          aria-current={p.activa ? "page" : undefined}
          className={`rounded-xl px-3 py-2.5 text-center transition ${
            p.activa ? "bg-white text-surco shadow-[0_2px_8px_rgb(10_40_20/0.1)]" : "text-stone-500 hover:text-surco"
          }`}
        >
          {p.texto}
        </Link>
      ))}
    </nav>
  );
}
