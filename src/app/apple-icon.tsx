// Ícono para "Agregar a pantalla de inicio" en iPhone
import { ImageResponse } from "next/og";
import { DibujoIcono } from "./dibujo-icono";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function IconoApple() {
  return new ImageResponse(<DibujoIcono tamano={180} />, size);
}
