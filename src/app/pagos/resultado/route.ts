// Mercado Pago regresa aquí al comprador después de pagar (o de cancelar).
// Se confirma el pago con Mercado Pago y se manda al comprador a sus solicitudes con un aviso.
import { NextResponse, type NextRequest } from "next/server";
import { registrarPago } from "@/lib/mercadopago";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const pagoId = params.get("payment_id") ?? params.get("collection_id");

  let resultado = "cancelado"; // el comprador regresó sin pagar
  if (pagoId && pagoId !== "null") {
    try {
      resultado = (await registrarPago(pagoId)) ?? "error";
    } catch (e) {
      console.error("Error al confirmar el pago", e);
      resultado = "error";
    }
  }

  const destino = new URL("/solicitudes", request.url);
  destino.searchParams.set("pago", resultado);
  return NextResponse.redirect(destino);
}
