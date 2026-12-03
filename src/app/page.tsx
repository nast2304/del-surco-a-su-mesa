import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";

const pasos = [
  {
    icono: "🌽",
    titulo: "El productor publica",
    texto: "Sube su cosecha con foto, precio y cuánto tiene disponible.",
  },
  {
    icono: "🔎",
    titulo: "El comprador encuentra",
    texto: "Busca en el catálogo y filtra por su municipio.",
  },
  {
    icono: "🤝",
    titulo: "Se ponen de acuerdo",
    texto: "El comprador envía una solicitud; el productor la acepta y se paga con Mercado Pago.",
  },
];

export default async function Inicio() {
  // Contadores de la portada (solo lectura; si falla la consulta, no se muestran)
  const supabase = await crearClienteServidor();
  const [productos, productores, municipios] = await Promise.all([
    supabase.from("productos").select("*", { count: "exact", head: true }).eq("activo", true),
    supabase.from("perfiles").select("*", { count: "exact", head: true }).eq("rol", "productor"),
    supabase.from("municipios").select("*", { count: "exact", head: true }),
  ]);
  const cifras = [
    { n: productos.count, texto: "productos" },
    { n: productores.count, texto: "productores" },
    { n: municipios.count, texto: "municipios" },
  ].filter((c) => c.n != null);

  return (
    <div className="space-y-14">
      {/* Portada a todo lo ancho con el paisaje del campo */}
      <section className="fondo-paisaje relative left-1/2 -mt-6 w-screen -translate-x-1/2 pb-28 pt-10 text-white sm:pb-36 sm:pt-14">
        <div className="mx-auto max-w-6xl px-4">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-maiz/35 bg-maiz/15 px-3 py-1.5 text-sm font-bold text-[#ffe3a3]">
            <i className="punto-pulso h-2 w-2 rounded-full bg-maiz" />
            Del campo al mercado, sin intermediarios
          </span>
          <h1 className="max-w-[18ch] text-[clamp(30px,4.6vw,52px)] font-bold leading-[1.08] drop-shadow-[0_2px_24px_rgb(0_0_0/0.25)]">
            Del surco a su mesa, <em className="texto-dorado not-italic">directo de quien lo cosecha</em>
          </h1>
          <p className="mt-4 max-w-[58ch] text-[17px] text-[#d6eadb]">
            Productores locales publican lo que cosechan. Compradores de la región lo encuentran y hacen su
            pedido directo, sin intermediarios.
          </p>

          {cifras.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {cifras.map((c) => (
                <div
                  key={c.texto}
                  className="min-w-28 flex-1 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-md sm:flex-none"
                >
                  <b className="block font-titulo text-[28px] leading-tight">{c.n}</b>
                  <span className="text-[13px] font-bold text-[#cfe5d4]">{c.texto}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/catalogo" className="boton-naranja rounded-xl px-6 py-3 text-center font-extrabold">
              Ver productos
            </Link>
            <Link
              href="/registro"
              className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-center font-extrabold backdrop-blur-sm transition hover:bg-white/20"
            >
              Soy productor
            </Link>
          </div>

          <p className="mt-6 inline-block rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-[15px] backdrop-blur-sm">
            Los precios y la disponibilidad que ves son <b>datos de prueba</b> para esta demostración.
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-24 sm:-mt-28">
        <h2 className="sr-only">¿Cómo funciona?</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="vidrio rounded-[22px] p-6 shadow-tarjeta-alta">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surco-claro text-2xl">{p.icono}</span>
                <span className="text-xs font-extrabold uppercase tracking-wide text-naranja">Paso {i + 1}</span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">{p.titulo}</h3>
              <p className="mt-1 text-sm text-stone-600">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
