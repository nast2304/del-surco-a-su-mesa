// Manifiesto de la app: permite "Instalar" / "Agregar a pantalla de inicio" en el celular
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Del surco a su mesa",
    short_name: "Del surco",
    description: "Conectamos a pequeños productores con compradores de su región.",
    lang: "es-MX",
    start_url: "/catalogo",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fafaf9",
    theme_color: "#2c7d38",
    // Logo del equipo; el dibujo ocupa ~72 % para que Android no lo recorte
    icons: [
      { src: "/iconos/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
