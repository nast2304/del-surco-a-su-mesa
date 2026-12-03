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
      <h1 className="text-2xl font-bold">Catálogo</h1>

      {/* Formulario GET: los filtros viven en la URL (?q=...&municipio=...) */}
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Buscar producto (ej. tomate)" className="min-w-48 flex-1 rounded border p-2" />
        <select name="municipio" defaultValue={municipio} className="rounded border p-2">
          <option value="">Todos los municipios</option>
          {(municipios as Municipio[] | null)?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>
        <button className="rounded bg-surco px-4 text-white">Buscar</button>
      </form>

      {!productos?.length && <p className="text-stone-500">No hay productos con esos filtros.</p>}

      <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {(productos as (Producto & { municipios: { nombre: string } | null })[] | null)?.map((p) => (
          <li key={p.id} className="overflow-hidden rounded-lg bg-white shadow">
            <Link href={`/producto/${p.id}`}>
              {p.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.foto_url} alt={p.nombre} className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-surco-claro text-4xl">🥬</div>
              )}
              <div className="space-y-1 p-3">
                <h2 className="font-semibold">{p.nombre}</h2>
                <p className="text-surco">
                  ${p.precio} / {p.unidad}
                </p>
                <p className="text-sm text-stone-500">
                  {p.municipios?.nombre ?? "Sin municipio"} · {p.disponibilidad} disponibles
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
