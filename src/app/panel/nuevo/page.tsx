// Panel del productor — menú "Agregar producto"
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import BotonEnviar from "@/components/BotonEnviar";
import CamposProducto from "@/components/CamposProducto";
import { leerCamposProducto, subirFoto } from "@/lib/productos";

export default async function AgregarProducto() {
  // El layout y la página se ejecutan en paralelo: cada uno revisa la sesión
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  if (sesion.perfil?.rol !== "productor") redirect("/catalogo");

  async function publicar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const foto_url = await subirFoto(supabase, user.id, formData);
    const { data: perfil } = await supabase.from("perfiles").select("municipio_id").eq("id", user.id).single();

    const nombre = leerCamposProducto(formData).nombre;
    await supabase.from("productos").insert({
      ...leerCamposProducto(formData),
      productor_id: user.id,
      municipio_id: perfil?.municipio_id ?? null,
      foto_url,
      es_prueba: true,
    });
    revalidatePath("/panel", "layout");
    revalidatePath("/catalogo");
    // Al publicar, se muestra la lista con un aviso
    redirect(`/panel?publicado=${encodeURIComponent(nombre)}`);
  }

  return (
    <form action={publicar} className="grid gap-4 rounded-2xl bg-white p-5 border border-linea shadow-tarjeta sm:grid-cols-2">
      <h2 className="text-lg font-semibold text-tierra sm:col-span-2">Publicar un producto nuevo</h2>
      <CamposProducto />
      <BotonEnviar textoCargando="Publicando…" className="sm:col-span-2">
        Publicar
      </BotonEnviar>
    </form>
  );
}
