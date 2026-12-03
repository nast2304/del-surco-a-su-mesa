// Persona 1 — Panel del productor: alta, edición y baja de productos
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BotonEnviar from "@/components/BotonEnviar";
import type { Producto } from "@/lib/types";

const UNIDADES = ["kg", "pieza", "caja", "manojo", "costal", "litro", "docena"];
// min-w-0 + w-full evitan que el campo de archivo ensanche la página en celular
const etiqueta = "flex min-w-0 flex-col gap-1 text-sm font-medium text-stone-700";
const campo = "w-full min-w-0 rounded border p-2 font-normal text-stone-900";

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

    // Foto opcional → Storage (bucket fotos-productos, carpeta = id del productor)
    let foto_url: string | null = null;
    const foto = formData.get("foto") as File | null;
    if (foto && foto.size > 0) {
      const ruta = `${user.id}/${Date.now()}-${foto.name}`;
      const { error } = await supabase.storage.from("fotos-productos").upload(ruta, foto);
      if (error) console.error("No se pudo subir la foto:", error.message);
      else foto_url = supabase.storage.from("fotos-productos").getPublicUrl(ruta).data.publicUrl;
    }

    const { data: perfil } = await supabase.from("perfiles").select("municipio_id").eq("id", user.id).single();

    await supabase.from("productos").insert({
      productor_id: user.id,
      nombre: String(formData.get("nombre")),
      descripcion: String(formData.get("descripcion") ?? ""),
      precio: Number(formData.get("precio")),
      unidad: String(formData.get("unidad") || "kg"),
      disponibilidad: Number(formData.get("disponibilidad")),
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

        <label className={etiqueta + " sm:col-span-2"}>
          Nombre del producto
          <input name="nombre" required placeholder="Ej. Jitomate saladet" className={campo} />
        </label>
        <label className={etiqueta + " sm:col-span-2"}>
          Descripción
          <textarea name="descripcion" placeholder="Ej. Cosecha de esta semana, sin químicos" className={campo} />
        </label>
        <label className={etiqueta}>
          Precio (MXN)
          <input name="precio" type="number" inputMode="decimal" step="0.01" min={0} required placeholder="Ej. 25" className={campo} />
        </label>
        <label className={etiqueta}>
          Se vende por
          <select name="unidad" defaultValue="kg" className={campo}>
            {UNIDADES.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
        <label className={etiqueta}>
          Cantidad disponible
          <input name="disponibilidad" type="number" inputMode="numeric" min={0} required placeholder="Ej. 80" className={campo} />
        </label>
        <label className={etiqueta}>
          Foto (opcional)
          <input name="foto" type="file" accept="image/*" className={campo + " text-sm file:mr-2 file:rounded file:border-0 file:bg-surco-claro file:px-2 file:py-1"} />
        </label>
        <BotonEnviar textoCargando="Publicando…" className="sm:col-span-2">
          Publicar
        </BotonEnviar>
      </form>

      <ul className="space-y-2">
        {(productos as Producto[] | null)?.map((p) => (
          <li key={p.id} className={`flex items-center gap-3 rounded-lg p-3 shadow ${p.activo ? "bg-white" : "bg-stone-100 text-stone-500"}`}>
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
            {/* TODO Persona 1: página /panel/editar/[id] para editar precio, disponibilidad y foto */}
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
