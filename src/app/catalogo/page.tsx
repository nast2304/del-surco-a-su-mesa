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
  // % y _ son comodines de ilike: se escapan para buscar el texto tal cual
  const busqueda = q.trim().slice(0, 60);
  if (busqueda) consulta = consulta.ilike("nombre", `%${busqueda.replace(/[%_\\]/g, "\\$&")}%`);
  if (municipio) consulta = consulta.eq("municipio_id", Number(municipio));
  const { data: productos } = await consulta;

  const municipioActual = (municipios as Municipio[] | null)?.find((m) => String(m.id) === municipio);
  const hayFiltros = Boolean(busqueda || municipio);
  const total = productos?.length ?? 0;
  const resumen = [
    total === 1 ? "1 producto" : `${total} productos`,
    busqueda && `con «${busqueda}»`,
    municipioActual && `en ${municipioActual.nombre}`,
  ]
    .filter(Boolean)
    .join(" ");
  // Enlace a un municipio conservando la búsqueda escrita
  const enlaceMunicipio = (id?: number) => {
    const params = new URLSearchParams();
    if (busqueda) params.set("q", busqueda);
    if (id) params.set("municipio", String(id));
    const qs = params.toString();
    return qs ? `/catalogo?${qs}` : "/catalogo";
  };

  return (
    <div className="space-y-6">
      <BannerPagina titulo="Catálogo" subtitulo="Productos frescos de productores de la región." />

      {/* Formulario GET: los filtros viven en la URL (?q=...&municipio=...) */}
      <form className="vidrio relative z-10 mx-2 -mt-12 grid gap-3 rounded-[22px] p-4 shadow-tarjeta-alta sm:mx-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-bold">
          ¿Qué buscas?
          <input name="q" type="search" maxLength={60} defaultValue={q} placeholder="🔎 Ej. jitomate, aguacate, maíz" className="min-h-12 w-full rounded-xl border px-3.5 text-base font-normal" />
        </label>
        {/* El municipio se elige con los botones de abajo; se conserva al buscar */}
        {municipio && <input type="hidden" name="municipio" value={municipio} />}
        <button className="boton-verde min-h-12 rounded-xl px-6 font-extrabold">Buscar</button>
      </form>

      {/* Municipios como filtro rápido */}
      <nav aria-label="Filtrar por municipio" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: undefined, nombre: "Todos" }, ...((municipios as Municipio[] | null) ?? [])].map((m) => {
          const activo = m.id ? String(m.id) === municipio : !municipio;
          return (
            <Link
              key={m.nombre}
              href={enlaceMunicipio(m.id)}
              aria-current={activo ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition ${
                activo
                  ? "border-surco bg-surco text-white"
                  : "border-linea bg-white text-stone-600 hover:border-milpa hover:text-surco"
              }`}
            >
              {m.nombre}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p role="status" className="font-semibold text-stone-700">
          {resumen}
        </p>
        {hayFiltros && (
          <Link href="/catalogo" className="text-sm font-bold text-surco underline-offset-4 hover:underline">
            Quitar filtros
          </Link>
        )}
      </div>

      {!total && (
        <div className="rounded-[18px] border-[1.5px] border-dashed border-[#cbd9cd] bg-white/70 p-10 text-center text-stone-600">
          <p className="text-4xl" aria-hidden>
            🧺
          </p>
          <p className="mt-2 font-semibold">
            {hayFiltros ? "No encontramos productos con esos filtros." : "Todavía no hay productos publicados."}
          </p>
          <p className="mt-1 text-sm">
            {hayFiltros
              ? "Prueba con otra palabra o con otro municipio."
              : "Cuando un productor publique su cosecha, aparecerá aquí."}
          </p>
          {hayFiltros && (
            <Link href="/catalogo" className="boton-verde mt-4 inline-block rounded-xl px-5 py-2.5 font-extrabold">
              Ver todos los productos
            </Link>
          )}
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
