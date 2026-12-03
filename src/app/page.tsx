import Link from "next/link";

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
    texto: "El comprador envía una solicitud y el productor la acepta y entrega.",
  },
];

export default function Inicio() {
  return (
    <div className="space-y-12 py-4 sm:py-8">
      <section className="overflow-hidden rounded-3xl bg-linear-to-br from-surco to-surco-oscuro px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16">
        <p className="mx-auto mb-4 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
          🌱 Del campo al mercado, sin intermediarios
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Del surco a su mesa</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/90">
          Productores locales publican lo que cosechan. Compradores de la región lo encuentran y
          hacen su pedido directo, sin intermediarios.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/catalogo"
            className="rounded-lg bg-maiz px-6 py-3 font-semibold text-tierra shadow transition hover:brightness-105"
          >
            Ver productos
          </Link>
          <Link
            href="/registro"
            className="rounded-lg border border-white/70 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            Soy productor
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-center text-2xl font-bold text-tierra">¿Cómo funciona?</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-stone-200">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surco-claro text-3xl">
                {p.icono}
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-surco">Paso {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{p.titulo}</h3>
              <p className="mt-1 text-sm text-stone-600">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
