// Aviso (webhook) de Mercado Pago: llega aunque el comprador cierre la ventana antes de regresar.
// No se confía en el contenido del aviso: solo se toma el id y se consulta el pago a Mercado Pago.
import { NextResponse, type NextRequest } from "next/server";
import { registrarPago } from "@/lib/mercadopago";

export async function POST(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const cuerpo = await request.json().catch(() => ({}));

  const tipo = cuerpo?.type ?? params.get("type") ?? params.get("topic");
  const pagoId = String(cuerpo?.data?.id ?? params.get("data.id") ?? params.get("id") ?? "");

  if (tipo === "payment" && pagoId) {
    try {
      await registrarPago(pagoId);
    } catch (e) {
      console.error("Webhook de Mercado Pago", e);
      // 500 → Mercado Pago reintenta el aviso más tarde
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
