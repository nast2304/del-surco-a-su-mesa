// Destino de los enlaces que manda Supabase por correo (por ejemplo, confirmar el cambio de correo).
// Canjea el código del enlace por la sesión y regresa a la página indicada.
import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const codigo = url.searchParams.get("code");
  const siguiente = url.searchParams.get("siguiente") ?? "/";
  // Solo rutas internas, para que el enlace no pueda mandar a otro sitio
  const destino = siguiente.startsWith("/") && !siguiente.startsWith("//") ? siguiente : "/";

  if (codigo) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL(`${destino}?cuenta=correo-confirmado`, url.origin));
  }
  return NextResponse.redirect(new URL(`${destino}?error=enlace-invalido`, url.origin));
}
