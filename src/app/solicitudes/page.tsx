// Persona 3 — Solicitudes: el comprador ve las suyas; el productor las consulta y cambia su estado.
// Pago: cuando el productor ACEPTA, el comprador ve el botón "Pagar" (Mercado Pago).
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import { ESTADOS, type EstadoSolicitud } from "@/lib/types";
import BotonEnviar from "@/components/BotonEnviar";
import BannerPagina from "@/components/BannerPagina";
import { calcularTotal, crearPreferencia, pagosConfigurados } from "@/lib/mercadopago";

const colores: Record<EstadoSolicitud, string> = {
  pendiente: "bg-[#fff0d6] text-[#b0680b]",
  aceptada: "bg-[#e1ecfb] text-[#2563b8]",
  rechazada: "bg-[#fde4e1] text-[#c0352b]",
  entregada: "bg-[#dcf3e4] text-[#17824a]",
};

// Avisos al regresar de Mercado Pago (/solicitudes?pago=...)
const avisosPago: Record<string, { texto: string; clase: string }> = {
  approved: { texto: "✅ ¡Pago aprobado! El productor ya puede ver que la solicitud está pagada.", clase: "bg-surco-claro text-surco" },
  pending: { texto: "⏳ Tu pago está pendiente (por ejemplo, en OXXO). Se actualizará solo cuando se acredite.", clase: "bg-maiz/25 text-tierra" },
  in_process: { texto: "⏳ Mercado Pago está revisando tu pago. Se actualizará solo en unos minutos.", clase: "bg-maiz/25 text-tierra" },
  rejected: { texto: "❌ El pago fue rechazado. Puedes intentarlo de nuevo con otro método.", clase: "bg-red-50 text-red-700" },
  cancelado: { texto: "No se completó el pago. Puedes intentarlo cuando quieras.", clase: "bg-stone-100 text-stone-600" },
  error: { texto: "⚠️ No pudimos procesar el pago. Intenta de nuevo en un momento.", clase: "bg-red-50 text-red-700" },
};

// Etiqueta del pago en cada solicitud
function EtiquetaPago({ estado }: { estado: string | null }) {
  if (!estado) return null;
  const info =
    estado === "approved"
      ? { texto: "💳 Pagado", clase: "bg-surco text-white" }
      : estado === "pending" || estado === "in_process"
        ? { texto: "⏳ Pago pendiente", clase: "bg-maiz/30 text-tierra" }
        : { texto: "Pago no completado", clase: "bg-stone-100 text-stone-600" };
  return <span className={`rounded-full px-3 py-0.5 text-sm font-medium ${info.clase}`}>{info.texto}</span>;
}

type Props = { searchParams: Promise<{ pago?: string }> };

export default async function Solicitudes({ searchParams }: Props) {
  const { pago } = await searchParams;
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  const esProductor = sesion.perfil?.rol === "productor";

  const supabase = await crearClienteServidor();
  // La política RLS ya filtra: cada quien solo ve las solicitudes donde participa
  const { data: solicitudes } = await supabase
    .from("solicitudes")
    .select("*, productos(nombre, unidad, precio), comprador:perfiles!solicitudes_comprador_id_fkey(nombre, telefono)")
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

  // El comprador paga una solicitud aceptada: se crea el cobro en Mercado Pago y se le manda allá
  async function pagar(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: s } = await supabase
      .from("solicitudes")
      .select("id, cantidad, estado, pago_estado, comprador_id, productos(nombre, unidad, precio)")
      .eq("id", String(formData.get("id")))
      .single();
    const producto = s?.productos as unknown as { nombre: string; unidad: string; precio: number } | null;
    // Solo el comprador, solo si fue aceptada y si no está pagada ya
    if (!s || !producto || s.comprador_id !== user.id || s.estado !== "aceptada" || s.pago_estado === "approved") {
      redirect("/solicitudes");
    }

    const h = await headers();
    const urlBase = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
    let urlPago: string;
    try {
      urlPago = await crearPreferencia({
        solicitudId: s.id,
        titulo: `${producto.nombre} (${s.cantidad} ${producto.unidad})`,
        cantidad: s.cantidad,
        precioUnitario: producto.precio,
        correo: user.email,
        urlBase,
      });
    } catch (e) {
      console.error("No se pudo crear el pago", e);
      redirect("/solicitudes?pago=error");
    }
    redirect(urlPago);
  }

  const puedeCobrar = pagosConfigurados();

  return (
    <div className="space-y-4">
      <BannerPagina
        titulo={esProductor ? "Solicitudes recibidas" : "Mis solicitudes"}
        subtitulo={esProductor ? "Acepta, rechaza o marca como entregados los pedidos." : "Sigue tus pedidos y paga cuando el productor los acepte."}
      />
      {pago && avisosPago[pago] && (
        <p role="status" className={`rounded-xl px-4 py-3 text-sm ${avisosPago[pago].clase}`}>
          {avisosPago[pago].texto}
        </p>
      )}
      {!solicitudes?.length && (
        <div className="rounded-[18px] border-[1.5px] border-dashed border-[#cbd9cd] bg-white/70 p-10 text-center text-stone-500">
          <p className="text-4xl">📋</p>
          <p className="mt-2">Aún no hay solicitudes.</p>
        </div>
      )}

      <ul className="space-y-3">
        {solicitudes?.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-[18px] border border-linea bg-white p-4 shadow-tarjeta transition hover:shadow-tarjeta-alta">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {s.cantidad} {s.productos?.unidad} de {s.productos?.nombre}
              </p>
              {esProductor && <p className="text-sm">Comprador: {s.comprador?.nombre} {s.comprador?.telefono && `· ${s.comprador.telefono}`}</p>}
              {s.mensaje && <p className="mt-2 rounded-xl bg-[#f2f7f1] px-3 py-2 text-sm italic text-stone-600">“{s.mensaje}”</p>}
              {s.productos?.precio != null && (
                <p className="mt-1 text-sm text-stone-600">
                  Total: <strong>${calcularTotal(s.productos.precio, s.cantidad).toFixed(2)} MXN</strong>
                </p>
              )}
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-extrabold capitalize ${colores[s.estado as EstadoSolicitud]}`}>{s.estado}</span>
            <EtiquetaPago estado={s.pago_estado} />
            {!esProductor && s.estado === "aceptada" && s.pago_estado !== "approved" && puedeCobrar && (
              <form action={pagar}>
                <input type="hidden" name="id" value={s.id} />
                <BotonEnviar textoCargando="Abriendo Mercado Pago…" className="!bg-[#009ee3] !bg-none px-4 text-sm !shadow-[0_6px_16px_rgb(0_158_227/0.3)] hover:!bg-[#0087c2]">
                  💳 Pagar con Mercado Pago
                </BotonEnviar>
              </form>
            )}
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
