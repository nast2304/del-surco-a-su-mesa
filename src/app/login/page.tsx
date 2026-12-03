"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function entrar(formData: FormData) {
    setCargando(true);
    setError(null);
    const supabase = crearClienteNavegador();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    });
    setCargando(false);
    if (error) return setError("Correo o contraseña incorrectos.");
    router.push("/catalogo");
    router.refresh();
  }

  return (
    <form action={entrar} className="mx-auto max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">Entrar</h1>
      <input name="email" type="email" required placeholder="Correo" className="w-full rounded border p-2" />
      <input name="password" type="password" required placeholder="Contraseña" className="w-full rounded border p-2" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={cargando} className="w-full rounded bg-surco py-2 text-white disabled:opacity-50">
        {cargando ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-sm">
        ¿No tienes cuenta? <Link href="/registro" className="text-surco underline">Regístrate</Link>
      </p>
    </form>
  );
}
