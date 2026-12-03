"use server";
// Cambios sensibles de la cuenta: correo y contraseña.
// Para comprobar que quien los pide es el dueño, siempre se pide la CONTRASEÑA ACTUAL
// y se verifica contra Supabase antes de hacer el cambio.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Devuelve el cliente y el usuario si la contraseña actual es correcta; si no, regresa a /perfil con error. */
async function verificarDueno(contrasenaActual: string) {
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login");
  if (!contrasenaActual) redirect("/perfil?error=actual-vacia#seguridad");

  // Volver a iniciar sesión con la contraseña actual es la prueba de que es el dueño
  const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: contrasenaActual });
  if (error) {
    const demasiados = /rate|too many/i.test(error.message);
    redirect(`/perfil?error=${demasiados ? "demasiados-intentos" : "actual-incorrecta"}#seguridad`);
  }
  return { supabase, user };
}

export async function cambiarCorreo(formData: FormData) {
  const nuevo = String(formData.get("correo_nuevo") ?? "").trim().toLowerCase();
  const actual = String(formData.get("contrasena_actual") ?? "");

  if (!CORREO_VALIDO.test(nuevo)) redirect("/perfil?error=correo-invalido#seguridad");
  const { supabase, user } = await verificarDueno(actual);
  if (nuevo === user.email?.toLowerCase()) redirect("/perfil?error=correo-igual#seguridad");

  // Si Supabase pide confirmar el cambio, el enlace del correo regresa a /auth/confirmar
  const h = await headers();
  const origen = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const { data, error } = await supabase.auth.updateUser(
    { email: nuevo },
    { emailRedirectTo: `${origen}/auth/confirmar?siguiente=/perfil` },
  );
  if (error) {
    const ocupado = /already|registered|exists/i.test(error.message);
    redirect(`/perfil?error=${ocupado ? "correo-ocupado" : "correo-fallo"}#seguridad`);
  }

  revalidatePath("/", "layout");
  // new_email queda pendiente cuando Supabase exige confirmar con el enlace
  redirect(`/perfil?cuenta=${data.user?.new_email ? "correo-pendiente" : "correo-cambiado"}#seguridad`);
}

export async function cambiarContrasena(formData: FormData) {
  const actual = String(formData.get("contrasena_actual") ?? "");
  const nueva = String(formData.get("contrasena_nueva") ?? "");
  const confirmar = String(formData.get("contrasena_confirmar") ?? "");

  if (nueva.length < 6) redirect("/perfil?error=clave-corta#seguridad");
  if (nueva !== confirmar) redirect("/perfil?error=clave-no-coincide#seguridad");
  if (nueva === actual) redirect("/perfil?error=clave-igual#seguridad");

  const { supabase } = await verificarDueno(actual);
  const { error } = await supabase.auth.updateUser({ password: nueva });
  if (error) redirect("/perfil?error=clave-fallo#seguridad");

  redirect("/perfil?cuenta=clave-cambiada#seguridad");
}
