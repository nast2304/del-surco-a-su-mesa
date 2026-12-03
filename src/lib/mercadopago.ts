// Integración con Mercado Pago (Checkout Pro) usando su API REST.
// Solo se usa en el servidor: el Access Token nunca llega al navegador.
import { crearClienteAdmin } from "@/lib/supabase/admin";

const API = "https://api.mercadopago.com";

/** ¿Están puestas las claves para cobrar? Si no, el botón "Pagar" no se muestra. */
export function pagosConfigurados() {
  return Boolean(process.env.MP_ACCESS_TOKEN && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** El total se calcula siempre en el servidor (precio × cantidad), nunca se confía en el navegador. */
export function calcularTotal(precio: number, cantidad: number) {
  return Math.round(Number(precio) * cantidad * 100) / 100;
}

async function llamarMP<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + ruta, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mercado Pago respondió ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

/**
 * Crea la "preferencia" de pago y regresa la URL de Mercado Pago a la que se manda al comprador.
 * external_reference = id de la solicitud, para saber qué se pagó cuando regrese la confirmación.
 */
export async function crearPreferencia(datos: {
  solicitudId: string;
  titulo: string;
  cantidad: number;
  precioUnitario: number;
  correo?: string;
  urlBase: string; // ej. https://del-surco.vercel.app
}) {
  const esPublica = datos.urlBase.startsWith("https://");
  const regreso = `${datos.urlBase}/pagos/resultado`;

  const preferencia = await llamarMP<{ id: string; init_point: string }>("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": `${datos.solicitudId}-${Date.now()}` },
    body: JSON.stringify({
      items: [
        {
          id: datos.solicitudId,
          title: datos.titulo,
          quantity: datos.cantidad,
          unit_price: Number(datos.precioUnitario),
          currency_id: "MXN",
        },
      ],
      payer: datos.correo ? { email: datos.correo } : undefined,
      external_reference: datos.solicitudId,
      statement_descriptor: "DEL SURCO",
      back_urls: { success: regreso, pending: regreso, failure: regreso },
      // Mercado Pago solo acepta regreso automático y avisos (webhook) con direcciones https públicas.
      // En localhost el comprador regresa con el botón "Volver al sitio".
      ...(esPublica
        ? { auto_return: "approved", notification_url: `${datos.urlBase}/api/pagos/webhook` }
        : {}),
    }),
  });
  return preferencia.init_point;
}

type PagoMP = {
  id: number;
  status: string; // approved, pending, in_process, rejected, cancelled, refunded...
  external_reference: string | null;
  transaction_amount: number;
  currency_id: string;
};

/**
 * Consulta el pago DIRECTAMENTE a Mercado Pago (no se confía en lo que diga la URL)
 * y guarda el resultado en la solicitud. Lo usan la página de regreso y el webhook.
 * Regresa el estado del pago, o null si el pago no es de esta app.
 */
export async function registrarPago(pagoId: string): Promise<string | null> {
  if (!/^\d+$/.test(pagoId)) return null;
  const pago = await llamarMP<PagoMP>(`/v1/payments/${pagoId}`);
  if (!pago.external_reference) return null;

  const admin = crearClienteAdmin();
  const { data: solicitud } = await admin
    .from("solicitudes")
    .select("id, cantidad, pago_estado, productos(precio)")
    .eq("id", pago.external_reference)
    .single();
  if (!solicitud) return null;

  // Un pago ya aprobado no se sobrescribe (p. ej. con un intento rechazado posterior)
  if (solicitud.pago_estado === "approved") return "approved";

  const producto = solicitud.productos as unknown as { precio: number } | null;
  const esperado = calcularTotal(producto?.precio ?? 0, solicitud.cantidad);
  // Se acepta solo si se pagó en pesos el monto completo
  const completo = pago.currency_id === "MXN" && pago.transaction_amount + 0.009 >= esperado;
  const estado = pago.status === "approved" && !completo ? "monto_incorrecto" : pago.status;

  await admin
    .from("solicitudes")
    .update({
      pago_estado: estado,
      pago_id: String(pago.id),
      pago_monto: pago.transaction_amount,
      pagado_en: estado === "approved" ? new Date().toISOString() : null,
    })
    .eq("id", solicitud.id);

  return estado;
}
