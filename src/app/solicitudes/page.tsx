// Persona 3 — Solicitudes: el comprador ve las suyas; el productor las consulta y cambia su estado
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import { ESTADOS, type EstadoSolicitud } from "@/lib/types";
import BotonEnviar from "@/components/BotonEnviar";

const colores: Record<EstadoSolicitud, string> = {
  pendiente: "bg-maiz/30 text-tierra",
  aceptada: "bg-blue-100 text-blue-800",
  rechazada: "bg-red-100 text-red-700",
  entregada: "bg-surco-claro text-surco",
};

export default async function Solicitudes() {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  const esProductor = sesion.perfil?.rol === "productor";

  const supabase = await crearClienteServidor();
  // La política RLS ya filtra: cada quien solo ve las solicitudes donde participa
  const { data: solicitudes } = await supabase
    .from("solicitudes")
    .select("*, productos(nombre, unidad), comprador:perfiles!solicitudes_comprador_id_fkey(nombre, telefono)")
    .order("creado_en", { ascending: false });

  async function cambiarEstado(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    await supabase
      .from("solicitudes")
      .update({ estado: String(formData.get("estado")) })
      .eq("id", String(formData.get("id")));
    revalidatePath("/solicitudes");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-tierra">{esProductor ? "Solicitudes recibidas" : "Mis solicitudes"}</h1>
      {!solicitudes?.length && (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white/60 p-10 text-center text-stone-500">
          <p className="text-4xl">📋</p>
          <p className="mt-2">Aún no hay solicitudes.</p>
        </div>
      )}

      <ul className="space-y-3">
        {solicitudes?.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {s.cantidad} {s.productos?.unidad} de {s.productos?.nombre}
              </p>
              {esProductor && <p className="text-sm">Comprador: {s.comprador?.nombre} {s.comprador?.telefono && `· ${s.comprador.telefono}`}</p>}
              {s.mensaje && <p className="mt-1 text-sm italic text-stone-500">“{s.mensaje}”</p>}
            </div>
            <span className={`rounded-full px-3 py-0.5 text-sm font-medium capitalize ${colores[s.estado as EstadoSolicitud]}`}>{s.estado}</span>
            {esProductor && (
              <form action={cambiarEstado} className="flex gap-1">
                <input type="hidden" name="id" value={s.id} />
                <select name="estado" defaultValue={s.estado} className="rounded-lg border p-1.5 text-sm">
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
                <BotonEnviar textoCargando="…" className="px-3 !py-1.5 text-sm">
                  Actualizar
                </BotonEnviar>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
