// Persona 2 (ficha) + Persona 3 (solicitud de pedido)
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BotonEnviar from "@/components/BotonEnviar";

type Props = { params: Promise<{ id: string }> };

export default async function FichaProducto({ params }: Props) {
  const { id } = await params;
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
    await supabase.from("solicitudes").insert({
      producto_id: id,
      comprador_id: user.id,
      productor_id: p.productor_id,
      cantidad: Number(formData.get("cantidad")),
      mensaje: String(formData.get("mensaje") ?? ""),
    });
    redirect("/solicitudes");
  }

  const telefono = p.perfiles?.telefono?.replace(/\D/g, "");
  const whatsapp = telefono
    ? `https://wa.me/${telefono}?text=${encodeURIComponent(`Hola, me interesa su producto "${p.nombre}" de Del surco a su mesa.`)}`
    : null;

  return (
    <article className="grid gap-6 md:grid-cols-2">
      {p.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.foto_url} alt={p.nombre} className="w-full rounded-lg object-cover" />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-lg bg-surco-claro text-7xl">🥬</div>
      )}

      <div className="space-y-3">
        <h1 className="text-3xl font-bold">{p.nombre}</h1>
        {p.es_prueba && <EtiquetaPrueba />}
        <p className="text-2xl text-surco">
          ${p.precio} / {p.unidad}
        </p>
        <p>{p.descripcion}</p>
        <p className="text-sm text-stone-500">
          {p.disponibilidad} disponibles · {p.municipios?.nombre ?? "Sin municipio"} · Productor:{" "}
          {p.perfiles?.nombre}
        </p>

        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-block rounded bg-green-600 px-4 py-2 text-white">
            Escribir por WhatsApp
          </a>
        )}

        {!p.activo ? (
          <p className="rounded bg-stone-100 p-3 text-sm text-stone-600">
            Este producto ya no está disponible.
          </p>
        ) : sesion?.perfil?.rol === "comprador" ? (
          <form action={solicitar} className="space-y-2 rounded-lg bg-white p-4 shadow">
            <h2 className="font-semibold">Hacer solicitud</h2>
            <input name="cantidad" type="number" min={1} max={p.disponibilidad} defaultValue={1} required className="w-full rounded border p-2" />
            <textarea name="mensaje" placeholder="Mensaje para el productor (opcional)" className="w-full rounded border p-2" />
            <BotonEnviar textoCargando="Enviando…" className="w-full">
              Enviar solicitud
            </BotonEnviar>
          </form>
        ) : (
          !sesion && <p className="text-sm">Inicia sesión como comprador para hacer una solicitud.</p>
        )}
      </div>
    </article>
  );
}
