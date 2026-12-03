// Persona 2 — Catálogo con búsqueda y filtros por producto y municipio
import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import type { Municipio, Producto } from "@/lib/types";

type Props = { searchParams: Promise<{ q?: string; municipio?: string }> };

export default async function Catalogo({ searchParams }: Props) {
  const { q = "", municipio = "" } = await searchParams;
  const supabase = await crearClienteServidor();

  const { data: municipios } = await supabase.from("municipios").select("*").order("nombre");

  let consulta = supabase
    .from("productos")
    .select("*, municipios(nombre)")
    .eq("activo", true)
    .order("creado_en", { ascending: false });
  if (q) consulta = consulta.ilike("nombre", `%${q}%`);
  if (municipio) consulta = consulta.eq("municipio_id", Number(municipio));
  const { data: productos } = await consulta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-tierra">Catálogo</h1>
        <p className="mt-1 text-stone-600">Productos frescos de productores de la región.</p>
      </div>

      {/* Formulario GET: los filtros viven en la URL (?q=...&municipio=...) */}
      <form className="flex flex-wrap gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200">
        <input name="q" defaultValue={q} placeholder="🔎 Buscar producto (ej. tomate)" className="min-w-48 flex-1 rounded-lg border p-2.5" />
        <select name="municipio" defaultValue={municipio} className="rounded-lg border p-2.5">
          <option value="">Todos los municipios</option>
          {(municipios as Municipio[] | null)?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>
        <button className="rounded-lg bg-surco px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-surco-oscuro">Buscar</button>
      </form>

      {!productos?.length && (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white/60 p-10 text-center text-stone-500">
          <p className="text-4xl">🧺</p>
          <p className="mt-2">No hay productos con esos filtros.</p>
        </div>
      )}

      <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
        {(productos as (Producto & { municipios: { nombre: string } | null })[] | null)?.map((p) => (
          <li
            key={p.id}
            className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <Link href={`/producto/${p.id}`} className="block">
              {p.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.foto_url} alt={p.nombre} className="h-44 w-full object-cover transition duration-300 group-hover:scale-105" />
              ) : (
                <div className="flex h-44 items-center justify-center bg-surco-claro text-5xl">🥬</div>
              )}
              <div className="space-y-1.5 p-4">
                <h2 className="text-lg font-semibold group-hover:text-surco">{p.nombre}</h2>
                <p className="text-xl font-bold text-surco">
                  ${p.precio} / {p.unidad}
                </p>
                <p className="text-sm text-stone-500">
                  📍 {p.municipios?.nombre ?? "Sin municipio"} · {p.disponibilidad} disponibles
                </p>
                {p.es_prueba && <EtiquetaPrueba />}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
