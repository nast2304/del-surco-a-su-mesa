"use client";

import { useFormStatus } from "react-dom";

// Botón de formulario que se bloquea mientras el servidor responde (evita envíos dobles)
export default function BotonEnviar({
  children,
  textoCargando = "Guardando…",
  className = "",
}: {
  children: React.ReactNode;
  textoCargando?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`boton-verde rounded-xl py-2.5 font-extrabold disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {pending ? textoCargando : children}
    </button>
  );
}
