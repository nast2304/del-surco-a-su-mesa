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
    <>
      {/* Fondo de página completa: paisaje del campo */}
      <div aria-hidden className="fixed inset-0 -z-10">
        <div className="fondo-paisaje h-full" />
      </div>
    <form action={entrar} className="mx-auto mt-6 max-w-md space-y-4 rounded-3xl border border-white/70 bg-white/92 p-6 shadow-[0_30px_80px_rgb(0_0_0/0.3)] backdrop-blur-xl sm:p-8">
      <div className="text-center">
        <p className="text-4xl">🌱</p>
        <h1 className="mt-2 text-2xl font-bold text-tierra">Entrar</h1>
        <p className="text-sm text-stone-500">Qué gusto verte de nuevo</p>
      </div>
      <input name="email" type="email" required placeholder="Correo" className="min-h-12 w-full rounded-xl border px-3.5" />
      <input name="password" type="password" required placeholder="Contraseña" className="min-h-12 w-full rounded-xl border px-3.5" />
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button disabled={cargando} className="boton-verde w-full rounded-xl py-3 font-extrabold disabled:opacity-50">
        {cargando ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-sm">
        ¿No tienes cuenta? <Link href="/registro" className="font-semibold text-surco hover:underline">Regístrate</Link>
      </p>
    </form>
    </>
  );
}
