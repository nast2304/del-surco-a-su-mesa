// Mi perfil: el usuario modifica sus datos personales (nombre, WhatsApp y municipio)
// y, comprobando su contraseña actual, su correo y su contraseña
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import BotonEnviar from "@/components/BotonEnviar";
import { cambiarContrasena, cambiarCorreo } from "./acciones";
import type { Municipio } from "@/lib/types";

type Props = { searchParams: Promise<{ guardado?: string; error?: string; cuenta?: string }> };

const etiqueta = "flex min-w-0 flex-col gap-1 text-sm font-medium text-stone-700";
const campo = "w-full min-w-0 rounded border p-2 font-normal text-stone-900";

export default async function MiPerfil({ searchParams }: Props) {
  const { guardado, error, cuenta } = await searchParams;
  const sesion = await obtenerSesion();
  if (!sesion?.perfil) redirect("/login");
  const { perfil, user } = sesion;

  const supabase = await crearClienteServidor();
  const { data: municipios } = await supabase.from("municipios").select("*").order("nombre");

  async function guardar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const nombre = String(formData.get("nombre") ?? "").trim().slice(0, 80);
    const telefono = String(formData.get("telefono") ?? "").replace(/\D/g, "");
    const municipio = String(formData.get("municipio_id") ?? "");
    if (nombre.length < 2) redirect("/perfil?error=nombre");
    if (telefono && telefono.length !== 10) redirect("/perfil?error=telefono");

    const municipio_id = municipio ? Number(municipio) : null;
    const { error } = await supabase
      .from("perfiles")
      .update({ nombre, telefono: telefono || null, municipio_id })
      .eq("id", user.id);
    if (error) redirect("/perfil?error=guardar");

    // Si un productor cambia de municipio, sus productos se muestran en el nuevo municipio
    const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).single();
    if (perfil?.rol === "productor") {
      await supabase.from("productos").update({ municipio_id }).eq("productor_id", user.id);
      revalidatePath("/catalogo");
    }

    revalidatePath("/", "layout"); // el encabezado muestra el nombre nuevo
    redirect("/perfil?guardado=1");
  }

  const mensajesError: Record<string, string> = {
    nombre: "Escribe tu nombre (al menos 2 letras).",
    telefono: "El WhatsApp debe tener 10 dígitos, por ejemplo 7221234567.",
    guardar: "No se pudieron guardar los cambios. Intenta de nuevo.",
    "actual-vacia": "Escribe tu contraseña actual para confirmar que eres el dueño de la cuenta.",
    "actual-incorrecta": "La contraseña actual no es correcta. No se hizo ningún cambio.",
    "demasiados-intentos": "Demasiados intentos. Espera unos minutos y vuelve a intentarlo.",
    "correo-invalido": "Escribe un correo válido, por ejemplo nombre@gmail.com.",
    "correo-igual": "Ese ya es tu correo actual.",
    "correo-ocupado": "Ese correo ya está registrado en otra cuenta.",
    "correo-fallo": "No se pudo cambiar el correo. Intenta más tarde.",
    "clave-corta": "La nueva contraseña debe tener al menos 6 caracteres.",
    "clave-no-coincide": "La nueva contraseña y su confirmación no coinciden.",
    "clave-igual": "La nueva contraseña debe ser distinta de la actual.",
    "clave-fallo": "No se pudo cambiar la contraseña. Intenta más tarde.",
    "enlace-invalido": "El enlace ya no es válido o ya se usó. Vuelve a pedir el cambio.",
  };
  const mensajesCuenta: Record<string, string> = {
    "correo-cambiado": "✅ Tu correo se cambió. Desde ahora entra con el correo nuevo.",
    "correo-pendiente":
      "📩 Te enviamos un enlace para confirmar el cambio. Ábrelo desde tu correo; hasta entonces sigues entrando con el correo actual.",
    "correo-confirmado": "✅ Confirmaste tu correo nuevo.",
    "clave-cambiada": "✅ Tu contraseña se cambió. Úsala la próxima vez que entres.",
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Mi perfil</h1>

      {guardado && (
        <p role="status" className="rounded-lg bg-surco-claro px-4 py-3 text-sm text-surco">
          ✅ Tus datos se guardaron.
        </p>
      )}
      {cuenta && mensajesCuenta[cuenta] && (
        <p role="status" className="rounded-lg bg-surco-claro px-4 py-3 text-sm text-surco">
          {mensajesCuenta[cuenta]}
        </p>
      )}
      {error && mensajesError[error] && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {mensajesError[error]}
        </p>
      )}

      <form action={guardar} className="space-y-3 rounded-lg bg-white p-4 shadow">
        <h2 className="font-semibold">Datos personales</h2>

        <label className={etiqueta}>
          Nombre completo
          <input name="nombre" required minLength={2} maxLength={80} defaultValue={perfil.nombre} className={campo} />
        </label>

        <label className={etiqueta}>
          WhatsApp (10 dígitos)
          <input
            name="telefono"
            type="tel"
            inputMode="numeric"
            placeholder="Ej. 7221234567"
            defaultValue={perfil.telefono ?? ""}
            className={campo}
          />
          <span className="text-xs font-normal text-stone-500">
            {perfil.rol === "productor"
              ? "Los compradores te escriben a este número desde tus productos."
              : "El productor puede contactarte a este número cuando haces una solicitud."}
          </span>
        </label>

        <label className={etiqueta}>
          Municipio
          <select name="municipio_id" defaultValue={perfil.municipio_id ?? ""} className={campo}>
            <option value="">Sin municipio</option>
            {(municipios as Municipio[] | null)?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
          {perfil.rol === "productor" && (
            <span className="text-xs font-normal text-stone-500">
              Si lo cambias, tus productos aparecerán en el catálogo con el nuevo municipio.
            </span>
          )}
        </label>

        <BotonEnviar textoCargando="Guardando…" className="w-full">
          Guardar cambios
        </BotonEnviar>
      </form>

      <section id="seguridad" className="scroll-mt-4 space-y-4 rounded-lg bg-white p-4 shadow">
        <div className="space-y-1 text-sm">
          <h2 className="text-base font-semibold">Seguridad de la cuenta</h2>
          <p>
            <span className="text-stone-500">Correo actual:</span> {user.email}
          </p>
          {user.new_email && (
            <p className="text-xs text-tierra">
              Cambio pendiente a <strong>{user.new_email}</strong>: confírmalo con el enlace que te enviamos.
            </p>
          )}
          <p>
            <span className="text-stone-500">Tipo de cuenta:</span> <span className="capitalize">{perfil.rol}</span>{" "}
            <span className="text-xs text-stone-500">(no se puede cambiar)</span>
          </p>
          <p className="rounded bg-stone-100 px-3 py-2 text-xs text-stone-600">
            🔒 Para cambiar tu correo o tu contraseña te pedimos tu <strong>contraseña actual</strong>, así
            comprobamos que eres el dueño de la cuenta.
          </p>
        </div>

        <details className="group rounded border">
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-surco">
            ✉️ Cambiar correo
          </summary>
          <form action={cambiarCorreo} className="space-y-3 border-t p-3">
            <label className={etiqueta}>
              Correo nuevo
              <input name="correo_nuevo" type="email" required autoComplete="email" className={campo} />
            </label>
            <label className={etiqueta}>
              Contraseña actual
              <input
                name="contrasena_actual"
                type="password"
                required
                autoComplete="current-password"
                className={campo}
              />
            </label>
            <BotonEnviar textoCargando="Comprobando…" className="w-full">
              Cambiar correo
            </BotonEnviar>
          </form>
        </details>

        <details className="group rounded border">
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-surco">
            🔑 Cambiar contraseña
          </summary>
          <form action={cambiarContrasena} className="space-y-3 border-t p-3">
            <label className={etiqueta}>
              Contraseña actual
              <input
                name="contrasena_actual"
                type="password"
                required
                autoComplete="current-password"
                className={campo}
              />
            </label>
            <label className={etiqueta}>
              Contraseña nueva (mínimo 6 caracteres)
              <input
                name="contrasena_nueva"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                className={campo}
              />
            </label>
            <label className={etiqueta}>
              Repite la contraseña nueva
              <input
                name="contrasena_confirmar"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                className={campo}
              />
            </label>
            <BotonEnviar textoCargando="Comprobando…" className="w-full">
              Cambiar contraseña
            </BotonEnviar>
          </form>
        </details>
      </section>
    </div>
  );
}
