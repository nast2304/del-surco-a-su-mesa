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
    <nav aria-label="Menú del panel" className="grid grid-cols-2 gap-1 rounded-xl bg-stone-200/70 p-1 text-sm font-semibold">
      {pestanas.map((p) => (
        <Link
          key={p.href}
          href={p.href}
          aria-current={p.activa ? "page" : undefined}
          className={`rounded-lg px-3 py-2 text-center transition ${
            p.activa ? "bg-white text-surco shadow" : "text-stone-600 hover:text-surco"
          }`}
        >
          {p.texto}
        </Link>
      ))}
    </nav>
  );
}
