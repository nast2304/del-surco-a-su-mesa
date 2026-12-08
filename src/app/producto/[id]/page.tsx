// Persona 2 (ficha) + Persona 3 (solicitud de pedido)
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

  return (
    <article className="grid gap-8 rounded-3xl bg-white p-4 border border-linea shadow-tarjeta sm:p-6 md:grid-cols-2">
      {p.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.foto_url} alt={p.nombre} className="w-full rounded-2xl object-cover shadow-sm" />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-surco-claro text-7xl">🥬</div>
      )}

      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-tierra">{p.nombre}</h1>
        {p.es_prueba && <EtiquetaPrueba />}
        <p className="text-3xl font-bold text-surco">
          ${p.precio} / {p.unidad}
        </p>
        <p className="leading-relaxed text-stone-700">{p.descripcion}</p>
        <ul className="flex flex-wrap gap-2 text-sm text-stone-600">
          <li className="rounded-full bg-stone-100 px-3 py-1">📦 {p.disponibilidad} disponibles</li>
          <li className="rounded-full bg-stone-100 px-3 py-1">📍 {p.municipios?.nombre ?? "Sin municipio"}</li>
          <li className="rounded-full bg-stone-100 px-3 py-1">👨‍🌾 Productor: {p.perfiles?.nombre}</li>
        </ul>

        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-green-700">
            Escribir por WhatsApp
          </a>
        )}

        {!p.activo ? (
          <p className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
            Este producto ya no está disponible.
          </p>
        ) : sesion?.perfil?.rol === "comprador" ? (
          <form action={solicitar} className="space-y-3 rounded-2xl bg-surco-claro/60 p-4 ring-1 ring-surco/20">
            <h2 className="font-semibold text-surco">🧺 Hacer solicitud</h2>
            {error === "cantidad" && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                Pide una cantidad entre 1 y {p.disponibilidad}.
              </p>
            )}
            <input name="cantidad" type="number" min={1} max={p.disponibilidad} step={1} defaultValue={1} required className="w-full rounded-lg border p-2.5" />
            <textarea name="mensaje" maxLength={500} placeholder="Mensaje para el productor (opcional)" className="w-full rounded-lg border p-2.5" />
            <BotonEnviar textoCargando="Enviando…" className="w-full">
              Enviar solicitud
            </BotonEnviar>
          </form>
        ) : (
          !sesion && <p className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">Inicia sesión como comprador para hacer una solicitud.</p>
        )}
      </div>
    </article>
  );
}
