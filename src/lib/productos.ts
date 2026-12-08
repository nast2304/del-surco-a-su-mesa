// Utilidades de servidor para el formulario de producto (publicar y editar)
import type { SupabaseClient } from "@supabase/supabase-js";

const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

/** Sube la foto del formulario a Storage (fotos-productos/<id del productor>/...) y devuelve su URL pública. */
export async function subirFoto(
  supabase: SupabaseClient,
  productorId: string,
  formData: FormData,
): Promise<string | null> {
  const foto = formData.get("foto") as File | null;
  if (!foto || foto.size === 0) return null;

  // Solo imágenes JPG/PNG/WebP de hasta 5 MB (Storage también lo exige; ver supabase/seguridad.sql)
  if (!TIPOS_FOTO.includes(foto.type) || foto.size > 5 * 1024 * 1024) {
    console.error("Foto rechazada:", foto.type, foto.size);
    return null;
  }

  // El nombre lo pone el servidor: no se usa el nombre original del archivo
  const extension = foto.type === "image/png" ? "png" : foto.type === "image/webp" ? "webp" : "jpg";
  const ruta = `${productorId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage.from("fotos-productos").upload(ruta, foto);
  if (error) {
    console.error("No se pudo subir la foto:", error.message);
    return null;
  }
  return supabase.storage.from("fotos-productos").getPublicUrl(ruta).data.publicUrl;
}

/** Número dentro de un rango; si no es número válido, regresa el mínimo. */
function enRango(valor: FormDataEntryValue | null, min: number, max: number, entero = false) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return min;
  const acotado = Math.min(Math.max(n, min), max);
  return entero ? Math.floor(acotado) : Math.round(acotado * 100) / 100;
}

/**
 * Lee los campos del formulario de producto y los limpia en el servidor:
 * no se confía en los límites del navegador (se pueden saltar). Coinciden con supabase/seguridad.sql.
 */
export function leerCamposProducto(formData: FormData) {
  return {
    nombre: String(formData.get("nombre") ?? "").trim().slice(0, 80),
    descripcion: String(formData.get("descripcion") ?? "").trim().slice(0, 1000),
    precio: enRango(formData.get("precio"), 0, 100000),
    unidad: String(formData.get("unidad") || "kg").trim().slice(0, 20),
    disponibilidad: enRango(formData.get("disponibilidad"), 0, 100000, true),
  };
}
