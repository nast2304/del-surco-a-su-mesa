// Persona 1 — Panel del productor: alta, edición y baja de productos
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BotonEnviar from "@/components/BotonEnviar";
import CamposProducto from "@/components/CamposProducto";
import { leerCamposProducto, subirFoto } from "@/lib/productos";
import type { Producto } from "@/lib/types";

export default async function Panel() {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  if (sesion.perfil?.rol !== "productor") redirect("/catalogo");

  const supabase = await crearClienteServidor();
  const { data: productos } = await supabase
    .from("productos")
    .select("*")
    .eq("productor_id", sesion.user.id)
    .order("activo", { ascending: false })
    .order("creado_en", { ascending: false });

  const { count: pendientes } = await supabase
    .from("solicitudes")
    .select("*", { count: "exact", head: true })
    .eq("productor_id", sesion.user.id)
    .eq("estado", "pendiente");

  async function publicar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const foto_url = await subirFoto(supabase, user.id, formData);
    const { data: perfil } = await supabase.from("perfiles").select("municipio_id").eq("id", user.id).single();

    await supabase.from("productos").insert({
      ...leerCamposProducto(formData),
      productor_id: user.id,
      municipio_id: perfil?.municipio_id ?? null,
      foto_url,
      es_prueba: true,
    });
    revalidatePath("/panel");
  }

  // "Dar de baja" solo oculta el producto del catálogo (activo = false).
  // No se borra para no perder las solicitudes que ya tiene.
  async function cambiarPublicacion(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    await supabase
      .from("productos")
      .update({ activo: formData.get("activo") === "true" })
      .eq("id", String(formData.get("id")));
    revalidatePath("/panel");
    revalidatePath("/catalogo");
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mi panel</h1>
        <Link href="/solicitudes" className="rounded bg-maiz px-4 py-2 font-semibold text-tierra">
          Solicitudes pendientes: {pendientes ?? 0}
        </Link>
      </div>

      <form action={publicar} className="grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">Publicar producto</h2>
        <CamposProducto />
        <BotonEnviar textoCargando="Publicando…" className="sm:col-span-2">
          Publicar
        </BotonEnviar>
      </form>

      <ul className="space-y-2">
        {(productos as Producto[] | null)?.map((p) => (
          <li key={p.id} className={`flex flex-wrap items-center gap-3 rounded-lg p-3 shadow ${p.activo ? "bg-white" : "bg-stone-100 text-stone-500"}`}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {p.nombre}
                {!p.activo && <span className="ml-2 text-xs font-normal">(dado de baja, no aparece en el catálogo)</span>}
              </p>
              <p className="text-sm text-stone-500">
                ${p.precio} / {p.unidad} · {p.disponibilidad} disponibles
              </p>
              {p.es_prueba && <EtiquetaPrueba />}
            </div>
            <Link href={`/panel/editar/${p.id}`} className="rounded px-3 py-1 text-sm text-surco ring-1 ring-surco">
              Editar
            </Link>
            <form action={cambiarPublicacion}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="activo" value={String(!p.activo)} />
              {p.activo ? (
                <BotonEnviar textoCargando="Quitando…" className="!bg-white px-3 !py-1 text-sm !text-red-600 ring-1 ring-red-300">
                  Dar de baja
                </BotonEnviar>
              ) : (
                <BotonEnviar textoCargando="Publicando…" className="px-3 !py-1 text-sm">
                  Volver a publicar
                </BotonEnviar>
              )}
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
