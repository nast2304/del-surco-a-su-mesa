// Persona 2 — Catálogo con búsqueda y filtros por producto y municipio
import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BannerPagina from "@/components/BannerPagina";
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
      <BannerPagina titulo="Catálogo" subtitulo="Productos frescos de productores de la región." />

      {/* Formulario GET: los filtros viven en la URL (?q=...&municipio=...) */}
      <form className="vidrio relative z-10 mx-2 -mt-12 grid gap-3 rounded-[22px] p-4 shadow-tarjeta-alta sm:mx-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-bold">
          ¿Qué buscas?
          <input name="q" defaultValue={q} placeholder="🔎 Ej. jitomate, aguacate, maíz" className="min-h-12 w-full rounded-xl border px-3.5 text-base font-normal" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          Municipio
        <select name="municipio" defaultValue={municipio} className="min-h-12 w-full rounded-xl border px-3 text-base font-normal">
          <option value="">Todos los municipios</option>
          {(municipios as Municipio[] | null)?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>
        </label>
        <button className="boton-verde min-h-12 rounded-xl px-6 font-extrabold">Buscar</button>
      </form>

      {!productos?.length && (
        <div className="rounded-[18px] border-[1.5px] border-dashed border-[#cbd9cd] bg-white/70 p-10 text-center text-stone-500">
          <p className="text-4xl">🧺</p>
          <p className="mt-2">No hay productos con esos filtros.</p>
        </div>
      )}

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-[18px]">
        {(productos as (Producto & { municipios: { nombre: string } | null })[] | null)?.map((p) => (
          <li
            key={p.id}
            className="group overflow-hidden rounded-[18px] border border-linea bg-white shadow-tarjeta transition duration-300 hover:-translate-y-1 hover:border-[#cfe2d2] hover:shadow-tarjeta-alta"
          >
            <Link href={`/producto/${p.id}`} className="flex h-full flex-col">
              {p.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <div className="overflow-hidden">
                  <img src={p.foto_url} alt={p.nombre} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-linear-to-br from-milpa to-surco-oscuro text-6xl drop-shadow">🥬</div>
              )}
              <div className="flex flex-1 flex-col gap-1.5 px-4 pb-4 pt-3.5">
                <p className="text-xs font-extrabold tracking-wide text-naranja">📍 {p.municipios?.nombre ?? "Sin municipio"}</p>
                <h2 className="text-lg font-semibold">{p.nombre}</h2>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <p className="whitespace-nowrap font-titulo text-[22px] font-bold text-bosque">
                    ${p.precio} <small className="font-sans text-sm font-bold text-stone-500">/ {p.unidad}</small>
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                      p.disponibilidad > 0 ? "bg-[#dcf3e4] text-[#17824a]" : "bg-[#fde4e1] text-[#c0352b]"
                    }`}
                  >
                    {p.disponibilidad > 0 ? `${p.disponibilidad} disponibles` : "Agotado"}
                  </span>
                </div>
                {p.es_prueba && <EtiquetaPrueba />}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
