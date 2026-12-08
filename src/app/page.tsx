// Portada: la cosecha real (productos recién publicados) y los municipios son lo primero que se ve
import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Municipio } from "@/lib/types";

const pasos = [
  { icono: "🌽", titulo: "El productor publica", texto: "Sube su cosecha con foto, precio y cuánto tiene disponible." },
  { icono: "🔎", titulo: "Tú lo encuentras", texto: "Buscas en el catálogo y filtras por tu municipio." },
  {
    icono: "🤝",
    titulo: "Se ponen de acuerdo",
    texto: "Envías una solicitud; el productor la acepta y pagas en persona o con tarjeta.",
  },
];

type Reciente = {
  id: string;
  nombre: string;
  precio: number;
  unidad: string;
  foto_url: string | null;
  municipios: { nombre: string } | null;
};

export default async function Inicio() {
  const supabase = await crearClienteServidor();
  const [{ data: recientes }, { data: municipios }, { data: activos }] = await Promise.all([
    supabase
      .from("productos")
      .select("id, nombre, precio, unidad, foto_url, municipios(nombre)")
      .eq("activo", true)
      .not("foto_url", "is", null)
      .order("creado_en", { ascending: false })
      .limit(3),
    supabase.from("municipios").select("*").order("nombre"),
    supabase.from("productos").select("municipio_id").eq("activo", true),
  ]);

  // Cuántos productos activos hay en cada municipio
  const porMunicipio = new Map<number, number>();
  for (const p of activos ?? []) {
    if (p.municipio_id) porMunicipio.set(p.municipio_id, (porMunicipio.get(p.municipio_id) ?? 0) + 1);
  }
  const productos = (recientes ?? []) as unknown as Reciente[];

  return (
    <div className="space-y-14">
      {/* Portada a todo lo ancho con el paisaje del campo */}
      <section className="fondo-paisaje relative left-1/2 -mt-6 w-screen -translate-x-1/2 pb-12 pt-10 text-white sm:pb-16 sm:pt-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0">
            <h1 className="max-w-[16ch] text-[clamp(32px,5vw,54px)] font-bold leading-[1.05] drop-shadow-[0_2px_24px_rgb(0_0_0/0.25)]">
              Compra directo a quien lo cosecha
            </h1>
            <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[#d6eadb]">
              Productores de Sultepec, Texcaltitlán, Almoloya de Alquisiras, Coatepec Harinas y Zacualpan publican
              lo que cosechan. Tú lo encuentras y haces tu pedido sin intermediarios.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalogo" className="boton-naranja rounded-xl px-6 py-3 text-center font-extrabold">
                Ver productos
              </Link>
              <Link
                href="/registro"
                className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-center font-extrabold backdrop-blur-sm transition hover:bg-white/20"
              >
                Quiero vender mi cosecha
              </Link>
            </div>

            <p className="mt-6 max-w-[52ch] text-sm text-[#b9d6c0]">
              Los precios y la disponibilidad que ves son <b className="text-white">datos de prueba</b> para esta
              demostración.
            </p>
          </div>

          {productos.length > 0 && (
            // min-w-0: sin esto, el carrusel estira la columna del grid y la página se ensancha en celular
            <div className="min-w-0">
              <h2 className="mb-3 font-titulo text-lg font-semibold text-[#ffe3a3]">Recién publicado</h2>
              {/* Celular: carrusel horizontal · Computadora: lista vertical */}
              <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
                {productos.map((p) => (
                  <li key={p.id} className="w-64 shrink-0 snap-start lg:w-auto">
                    <Link
                      href={`/producto/${p.id}`}
                      className="flex items-center gap-4 rounded-2xl bg-white p-2.5 pr-4 text-tinta shadow-tarjeta-alta transition hover:-translate-y-0.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.foto_url!} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-titulo text-lg font-semibold">{p.nombre}</p>
                        <p className="font-bold text-bosque">
                          ${p.precio} <span className="text-sm font-semibold text-stone-500">/ {p.unidad}</span>
                        </p>
                        <p className="truncate text-sm text-naranja">📍 {p.municipios?.nombre ?? "Sin municipio"}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Buscar por municipio */}
      <section aria-labelledby="titulo-municipios" className="space-y-4">
        <div>
          <h2 id="titulo-municipios" className="text-2xl font-bold text-bosque">
            Busca por municipio
          </h2>
          <p className="text-stone-600">Encuentra lo que se cosecha cerca de ti.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(municipios as Municipio[] | null)?.map((m) => {
            const total = porMunicipio.get(m.id) ?? 0;
            return (
              <li key={m.id}>
                <Link
                  href={`/catalogo?municipio=${m.id}`}
                  className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-linea bg-white p-4 shadow-tarjeta transition hover:border-milpa"
                >
                  <span className="font-titulo text-[17px] font-semibold leading-tight">{m.nombre}</span>
                  <span className={`text-sm font-bold ${total > 0 ? "text-surco" : "text-stone-400"}`}>
                    {total === 0 ? "Sin productos aún" : total === 1 ? "1 producto" : `${total} productos`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Cómo funciona: sí es una secuencia, por eso va numerada */}
      <section aria-labelledby="titulo-pasos" className="space-y-4">
        <h2 id="titulo-pasos" className="text-2xl font-bold text-bosque">
          Cómo funciona
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="flex gap-4 rounded-2xl bg-surco-claro/70 p-5">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surco font-titulo text-lg font-bold text-white"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">
                  <span aria-hidden className="mr-1">
                    {p.icono}
                  </span>
                  {p.titulo}
                </h3>
                <p className="mt-1 text-sm text-stone-600">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
