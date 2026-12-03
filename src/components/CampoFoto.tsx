"use client";

import { useState } from "react";

// Vercel rechaza peticiones de más de 4.5 MB y una foto de celular suele pesar más.
// Por eso la foto se reduce en el navegador ANTES de enviarse.
const LADO_MAXIMO = 1600; // px del lado más largo
const CALIDAD = 0.8; // calidad JPEG (0 a 1)
const LIMITE_BYTES = 4 * 1024 * 1024;

function formatear(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

async function comprimir(archivo: File): Promise<File> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const ancho = Math.round(imagen.width * escala);
  const alto = Math.round(imagen.height * escala);

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, ancho, alto);
  imagen.close();

  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", CALIDAD));
  if (!blob) throw new Error("No se pudo comprimir la imagen");

  const nombre = archivo.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], nombre, { type: "image/jpeg" });
}

export default function CampoFoto({ className = "" }: { className?: string }) {
  const [estado, setEstado] = useState<string | null>(null);
  const [error, setError] = useState(false);

  async function alCambiar(e: React.ChangeEvent<HTMLInputElement>) {
    const entrada = e.currentTarget;
    const original = entrada.files?.[0];
    setError(false);
    if (!original) return setEstado(null);

    setEstado("Reduciendo foto…");
    // Mientras se reduce, el formulario no se puede enviar (validación del navegador)
    entrada.setCustomValidity("Espera, se está reduciendo la foto…");
    try {
      const reducida = await comprimir(original);
      // Solo se reemplaza si de verdad quedó más ligera
      if (reducida.size < original.size) {
        const dt = new DataTransfer();
        dt.items.add(reducida);
        entrada.files = dt.files;
      }
      const final = entrada.files![0];
      setEstado(`Lista: ${formatear(final.size)} (original ${formatear(original.size)})`);
    } catch {
      // Navegador sin soporte o formato raro: se envía la original si cabe
      if (original.size > LIMITE_BYTES) {
        entrada.value = "";
        setError(true);
        setEstado(`La foto pesa ${formatear(original.size)}; elige una de menos de 4 MB.`);
      } else {
        setEstado(`Se enviará sin reducir (${formatear(original.size)}).`);
      }
    } finally {
      entrada.setCustomValidity("");
    }
  }

  return (
    <>
      <input name="foto" type="file" accept="image/*" onChange={alCambiar} className={className} />
      {estado && (
        <span aria-live="polite" className={`text-xs font-normal ${error ? "text-red-600" : "text-stone-500"}`}>
          {estado}
        </span>
      )}
    </>
  );
}
