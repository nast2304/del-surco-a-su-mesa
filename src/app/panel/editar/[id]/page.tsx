// Panel del productor — Editar producto (nombre, descripción, precio, unidad, disponibilidad y foto)
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import BotonEnviar from "@/components/BotonEnviar";
import CamposProducto from "@/components/CamposProducto";
import { leerCamposProducto, subirFoto } from "@/lib/productos";
import type { Producto } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export default async function EditarProducto({ params }: Props) {
  const { id } = await params;
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  if (sesion.perfil?.rol !== "productor") redirect("/catalogo");

  const supabase = await crearClienteServidor();
  // Solo el dueño puede editar: si el producto es de otro productor, no se encuentra
  const { data } = await supabase
    .from("productos")
    .select("*")
    .eq("id", id)
    .eq("productor_id", sesion.user.id)
    .single();
  if (!data) notFound();
  const producto = data as Producto;

  async function guardar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const foto_url = await subirFoto(supabase, user.id, formData);
    await supabase
      .from("productos")
      .update({
        ...leerCamposProducto(formData),
        // Si no se eligió foto nueva, se conserva la anterior
        ...(foto_url ? { foto_url } : {}),
      })
      .eq("id", id)
      .eq("productor_id", user.id);

    revalidatePath("/panel", "layout");
    revalidatePath("/catalogo");
    revalidatePath(`/producto/${id}`);
    redirect("/panel");
  }

  return (
    <div className="space-y-3">
      <Link href="/panel" className="text-sm text-surco underline">
        ← Volver a mis productos
      </Link>

      <form action={guardar} className="grid gap-4 rounded-2xl bg-white p-5 border border-linea shadow-tarjeta sm:grid-cols-2">
        <h2 className="text-lg font-semibold text-tierra sm:col-span-2">Editar producto</h2>

        {producto.foto_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.foto_url}
            alt={`Foto actual de ${producto.nombre}`}
            className="h-40 w-full rounded object-cover sm:col-span-2"
          />
        )}

        <CamposProducto producto={producto} />

        <BotonEnviar textoCargando="Guardando…" className="sm:col-span-2">
          Guardar cambios
        </BotonEnviar>
      </form>
    </div>
  );
}
