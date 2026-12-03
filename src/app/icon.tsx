// Íconos de la app (pestaña del navegador y app instalada), generados como PNG.
// Rutas: /icon/32, /icon/192 y /icon/512
import { ImageResponse } from "next/og";
import { DibujoIcono } from "./dibujo-icono";

export const contentType = "image/png";

const TAMANOS = [32, 192, 512];

export function generateImageMetadata() {
  return TAMANOS.map((t) => ({ id: String(t), size: { width: t, height: t }, contentType }));
}

// En Next 15 "id" llega como texto; en Next 16 como promesa. "await" sirve para ambos.
export default async function Icono({ id }: { id: string | Promise<string> }) {
  const tamano = Number(await id);
  return new ImageResponse(<DibujoIcono tamano={tamano} />, { width: tamano, height: tamano });
}
