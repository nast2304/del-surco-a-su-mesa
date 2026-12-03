// Persona 1 — Panel del productor: alta, edición y baja de productos
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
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
      if (!error) foto_url = supabase.storage.from("fotos-productos").getPublicUrl(ruta).data.publicUrl;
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

  async function darDeBaja(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    await supabase.from("productos").delete().eq("id", String(formData.get("id")));
    revalidatePath("/panel");
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mi panel</h1>
        <Link href="/solicitudes" className="rounded bg-maiz px-4 py-2 font-semibold text-tierra">
          Solicitudes pendientes: {pendientes ?? 0}
        </Link>
      </div>

      <form action={publicar} className="grid gap-2 rounded-lg bg-white p-4 shadow sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">Publicar producto</h2>
        <input name="nombre" required placeholder="Nombre (ej. Jitomate saladet)" className="rounded border p-2 sm:col-span-2" />
        <textarea name="descripcion" placeholder="Descripción" className="rounded border p-2 sm:col-span-2" />
        <input name="precio" type="number" step="0.01" min={0} required placeholder="Precio" className="rounded border p-2" />
        <input name="unidad" placeholder="Unidad (kg, pieza, caja…)" className="rounded border p-2" />
        <input name="disponibilidad" type="number" min={0} required placeholder="Disponibilidad" className="rounded border p-2" />
        <input name="foto" type="file" accept="image/*" capture="environment" className="rounded border p-2" />
        <button className="rounded bg-surco py-2 text-white sm:col-span-2">Publicar</button>
      </form>

      <ul className="space-y-2">
        {(productos as Producto[] | null)?.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-lg bg-white p-3 shadow">
            <div className="flex-1">
              <p className="font-semibold">{p.nombre}</p>
              <p className="text-sm text-stone-500">
                ${p.precio} / {p.unidad} · {p.disponibilidad} disponibles
              </p>
              {p.es_prueba && <EtiquetaPrueba />}
            </div>
            {/* TODO Persona 1: página /panel/editar/[id] para editar precio, disponibilidad y foto */}
            <form action={darDeBaja}>
              <input type="hidden" name="id" value={p.id} />
              <button className="rounded border border-red-300 px-3 py-1 text-sm text-red-600">Dar de baja</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
