"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";
import type { Municipio, Rol } from "@/lib/types";

export default function Registro() {
  const router = useRouter();
  const [rol, setRol] = useState<Rol>("comprador");
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    crearClienteNavegador()
      .from("municipios")
      .select("*")
      .order("nombre")
      .then(({ data }) => setMunicipios(data ?? []));
  }, []);

  async function registrar(formData: FormData) {
    setCargando(true);
    setError(null);
    const supabase = crearClienteNavegador();
    // El trigger crear_perfil (schema.sql) toma estos datos y crea la fila en "perfiles"
    const { error } = await supabase.auth.signUp({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      options: {
        data: {
          nombre: formData.get("nombre"),
          rol,
          telefono: formData.get("telefono"),
          municipio_id: formData.get("municipio_id"),
        },
      },
    });
    setCargando(false);
    if (error) return setError(error.message);
    router.push(rol === "productor" ? "/panel" : "/catalogo");
    router.refresh();
  }

  return (
    <>
      {/* Fondo de página completa: paisaje del campo */}
      <div aria-hidden className="fixed inset-0 -z-10">
        <div className="fondo-paisaje h-full" />
      </div>
    <form action={registrar} className="mx-auto mt-6 max-w-md space-y-4 rounded-3xl border border-white/70 bg-white/92 p-6 shadow-[0_30px_80px_rgb(0_0_0/0.3)] backdrop-blur-xl sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-tierra">Crear cuenta</h1>
        <p className="text-sm text-stone-500">¿Vendes tu cosecha o quieres comprar?</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(["productor", "comprador"] as Rol[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRol(r)}
            className={`rounded-2xl border-2 py-3.5 font-extrabold capitalize transition ${rol === r ? "boton-verde border-transparent" : "border-linea bg-white text-stone-600 hover:border-milpa"}`}
          >
            {r === "productor" ? "🌽 " : "🛒 "}
            {r}
          </button>
        ))}
      </div>

      <input name="nombre" required minLength={2} maxLength={80} placeholder="Nombre" className="min-h-12 w-full rounded-xl border px-3.5" />
      <input name="telefono" type="tel" placeholder="WhatsApp (opcional)" className="min-h-12 w-full rounded-xl border px-3.5" />
      <select name="municipio_id" className="min-h-12 w-full rounded-xl border px-3.5" defaultValue="">
        <option value="">Municipio…</option>
        {municipios.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nombre}
          </option>
        ))}
      </select>
      <input name="email" type="email" required placeholder="Correo" className="min-h-12 w-full rounded-xl border px-3.5" />
      <input name="password" type="password" required minLength={6} placeholder="Contraseña (mín. 6)" className="min-h-12 w-full rounded-xl border px-3.5" />

      <label className="flex items-start gap-2 text-sm text-stone-600">
        <input name="acepto" type="checkbox" required className="mt-1 h-4 w-4 accent-[#2c7d38]" />
        <span>
          Leí y acepto el{" "}
          <Link href="/privacidad" target="_blank" className="font-semibold text-surco underline">
            Aviso de privacidad
          </Link>
          . Mis datos solo se usan para publicar productos y contactar entre productor y comprador.
        </span>
      </label>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button disabled={cargando} className="boton-verde w-full rounded-xl py-3 font-extrabold disabled:opacity-50">
        {cargando ? "Creando…" : `Registrarme como ${rol}`}
      </button>
    </form>
    </>
  );
}
