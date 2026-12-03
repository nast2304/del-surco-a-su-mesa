"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
    <form action={registrar} className="mx-auto mt-4 max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-md ring-1 ring-stone-200 sm:p-8">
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
            className={`rounded-xl border-2 py-3 capitalize transition ${rol === r ? "border-surco bg-surco-claro font-semibold text-surco" : "border-stone-200 text-stone-600 hover:border-surco/50"}`}
          >
            {r === "productor" ? "🌽 " : "🛒 "}
            {r}
          </button>
        ))}
      </div>

      <input name="nombre" required placeholder="Nombre" className="w-full rounded-lg border p-2.5" />
      <input name="telefono" type="tel" placeholder="WhatsApp (opcional)" className="w-full rounded-lg border p-2.5" />
      <select name="municipio_id" className="w-full rounded-lg border p-2.5" defaultValue="">
        <option value="">Municipio…</option>
        {municipios.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nombre}
          </option>
        ))}
      </select>
      <input name="email" type="email" required placeholder="Correo" className="w-full rounded-lg border p-2.5" />
      <input name="password" type="password" required minLength={6} placeholder="Contraseña (mín. 6)" className="w-full rounded-lg border p-2.5" />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button disabled={cargando} className="w-full rounded-lg bg-surco py-2.5 font-semibold text-white shadow-sm transition hover:bg-surco-oscuro disabled:opacity-50">
        {cargando ? "Creando…" : `Registrarme como ${rol}`}
      </button>
    </form>
  );
}
