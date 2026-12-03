// Utilidades de servidor para el formulario de producto (publicar y editar)
import type { SupabaseClient } from "@supabase/supabase-js";

/** Sube la foto del formulario a Storage (fotos-productos/<id del productor>/...) y devuelve su URL pública. */
export async function subirFoto(
  supabase: SupabaseClient,
  productorId: string,
  formData: FormData,
): Promise<string | null> {
  const foto = formData.get("foto") as File | null;
  if (!foto || foto.size === 0) return null;

  const ruta = `${productorId}/${Date.now()}-${foto.name}`;
  const { error } = await supabase.storage.from("fotos-productos").upload(ruta, foto);
  if (error) {
    console.error("No se pudo subir la foto:", error.message);
    return null;
  }
  return supabase.storage.from("fotos-productos").getPublicUrl(ruta).data.publicUrl;
}

/** Lee los campos de texto y números del formulario de producto. */
export function leerCamposProducto(formData: FormData) {
  return {
    nombre: String(formData.get("nombre")).trim(),
    descripcion: String(formData.get("descripcion") ?? "").trim(),
    precio: Number(formData.get("precio")),
    unidad: String(formData.get("unidad") || "kg"),
    disponibilidad: Number(formData.get("disponibilidad")),
  };
}
