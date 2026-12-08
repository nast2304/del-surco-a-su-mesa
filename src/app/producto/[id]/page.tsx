// Persona 2 (ficha) + Persona 3 (solicitud de pedido)
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BotonEnviar from "@/components/BotonEnviar";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };

export default async function FichaProducto({ params, searchParams }: Props) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await crearClienteServidor();
  const sesion = await obtenerSesion();

  const { data: p } = await supabase
    .from("productos")
    .select("*, municipios(nombre), perfiles(nombre, telefono)")
    .eq("id", id)
    .single();
  if (!p) notFound();

  async function solicitar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    // Validación en el servidor (el navegador se puede saltar): cantidad entera entre 1 y lo disponible
    const { data: actual } = await supabase
      .from("productos")
      .select("activo, disponibilidad")
      .eq("id", id)
      .single();
    const cantidad = Number(formData.get("cantidad"));
    if (!actual?.activo || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > actual.disponibilidad) {
      redirect(`/producto/${id}?error=cantidad`);
    }

    await supabase.from("solicitudes").insert({
      producto_id: id,
      comprador_id: user.id,
      productor_id: p.productor_id,
      cantidad,
      mensaje: String(formData.get("mensaje") ?? "").trim().slice(0, 500),
    });
    redirect("/solicitudes");
  }

  const telefono = p.perfiles?.telefono?.replace(/\D/g, "");
  const whatsapp = telefono
    ? `https://wa.me/${telefono}?text=${encodeURIComponent(`Hola, me interesa su producto "${p.nombre}" de Del surco a su mesa.`)}`
    : null;

  const productor = p.perfiles?.nombre ?? "Productor";
  const agotado = p.disponibilidad < 1;
  const etiqueta = "flex flex-col gap-1 text-sm font-bold text-stone-700";

  return (
    <div className="space-y-4">
      <Link href="/catalogo" className="inline-block text-sm font-bold text-surco underline-offset-4 hover:underline">
        ← Volver al catálogo
      </Link>

      <article className="grid gap-6 rounded-3xl border border-linea bg-white p-4 shadow-tarjeta sm:p-6 md:grid-cols-2 md:gap-10">
        <div className="md:sticky md:top-6 md:self-start">
          {p.foto_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.foto_url} alt={p.nombre} className="aspect-square w-full rounded-2xl object-cover" />
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-2xl bg-surco-claro text-7xl" aria-hidden>
              🧺
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-extrabold text-naranja">📍 {p.municipios?.nombre ?? "Sin municipio"}</p>
            <h1 className="text-[clamp(28px,4vw,38px)] font-bold leading-tight text-bosque">{p.nombre}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-titulo text-3xl font-bold text-surco">
                ${p.precio} <span className="font-sans text-base font-bold text-stone-500">/ {p.unidad}</span>
              </p>
              <span
                className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                  agotado ? "bg-[#fde4e1] text-[#c0352b]" : "bg-[#dcf3e4] text-[#17824a]"
                }`}
              >
                {agotado ? "Agotado" : `${p.disponibilidad} ${p.unidad} disponibles`}
              </span>
            </div>
            {p.es_prueba && <EtiquetaPrueba />}
          </div>

          {p.descripcion && <p className="max-w-[60ch] leading-relaxed text-stone-700">{p.descripcion}</p>}

          {/* Quién lo cosecha */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-crema p-4">
            <span
              aria-hidden
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surco font-titulo text-xl font-bold text-white"
            >
              {productor.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-stone-500">Lo cosecha</p>
              <p className="truncate font-bold">{productor}</p>
            </div>
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#1f9d55] px-4 py-2.5 font-extrabold text-white transition hover:bg-[#178246]"
              >
                Escribir por WhatsApp
              </a>
            )}
          </div>

          {!p.activo ? (
            <p className="rounded-xl bg-stone-100 p-4 text-stone-600">Este producto ya no está disponible.</p>
          ) : sesion?.perfil?.rol === "comprador" ? (
            agotado ? (
              <p className="rounded-xl bg-stone-100 p-4 text-stone-600">
                Por ahora no hay disponibilidad. Escríbele al productor para saber cuándo vuelve a tener.
              </p>
            ) : (
              <form action={solicitar} className="space-y-3 rounded-2xl border border-surco/20 bg-surco-claro/60 p-4">
                <h2 className="text-lg font-semibold text-bosque">Hacer una solicitud</h2>
                {error === "cantidad" && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    Pide una cantidad entre 1 y {p.disponibilidad}.
                  </p>
                )}
                <label className={etiqueta}>
                  Cantidad ({p.unidad})
                  <input
                    name="cantidad"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={p.disponibilidad}
                    step={1}
                    defaultValue={1}
                    required
                    className="min-h-12 w-full rounded-xl border px-3.5 font-normal"
                  />
                </label>
                <label className={etiqueta}>
                  Mensaje para {productor.split(" ")[0]} (opcional)
                  <textarea
                    name="mensaje"
                    maxLength={500}
                    rows={3}
                    placeholder="Ej. ¿Me lo puede entregar el sábado en la plaza?"
                    className="w-full rounded-xl border p-3.5 font-normal"
                  />
                </label>
                <BotonEnviar textoCargando="Enviando…" className="w-full">
                  Enviar solicitud
                </BotonEnviar>
                <p className="text-xs text-stone-500">
                  Cuando el productor la acepte, podrás pagar en persona al recibir o con tarjeta.
                </p>
              </form>
            )
          ) : !sesion ? (
            <div className="rounded-2xl bg-crema p-4">
              <p className="font-semibold">Para pedir este producto necesitas una cuenta de comprador.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/login" className="boton-verde rounded-xl px-5 py-2.5 font-extrabold">
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-xl border border-surco px-5 py-2.5 font-extrabold text-surco transition hover:bg-surco-claro"
                >
                  Crear cuenta
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </article>
    </div>
  );
}
