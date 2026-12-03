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
      className={`rounded-lg bg-surco py-2 font-semibold text-white shadow-sm transition hover:bg-surco-oscuro disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {pending ? textoCargando : children}
    </button>
  );
}
