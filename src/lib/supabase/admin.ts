// Cliente de Supabase con la clave service_role: SALTA las reglas RLS.
// Úsalo SOLO en el servidor (Route Handlers / Server Actions) y solo para confirmar pagos.
// Nunca lo importes en un componente "use client".
import { createClient } from "@supabase/supabase-js";

export function crearClienteAdmin() {
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!clave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en las variables de entorno");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
