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
    <form action={registrar} className="mx-auto max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">Crear cuenta</h1>

      <div className="grid grid-cols-2 gap-2">
        {(["productor", "comprador"] as Rol[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRol(r)}
            className={`rounded border py-3 capitalize ${rol === r ? "border-surco bg-surco-claro font-semibold" : ""}`}
          >
            {r === "productor" ? "🌽 " : "🛒 "}
            {r}
          </button>
        ))}
      </div>

      <input name="nombre" required placeholder="Nombre" className="w-full rounded border p-2" />
      <input name="telefono" type="tel" placeholder="WhatsApp (opcional)" className="w-full rounded border p-2" />
      <select name="municipio_id" className="w-full rounded border p-2" defaultValue="">
        <option value="">Municipio…</option>
        {municipios.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nombre}
          </option>
        ))}
      </select>
      <input name="email" type="email" required placeholder="Correo" className="w-full rounded border p-2" />
      <input name="password" type="password" required minLength={6} placeholder="Contraseña (mín. 6)" className="w-full rounded border p-2" />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={cargando} className="w-full rounded bg-surco py-2 text-white disabled:opacity-50">
        {cargando ? "Creando…" : `Registrarme como ${rol}`}
      </button>
    </form>
  );
}
