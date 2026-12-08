import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La raíz del proyecto es esta carpeta (evita confusión con otros package-lock.json de la compu)
  outputFileTracingRoot: path.join(__dirname),
  // Las fotos tomadas con el celular suelen pasar del límite de 1 MB de las Server Actions
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
  images: {
    // Fotos de productos guardadas en Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  // Encabezados de seguridad en todas las páginas
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Nadie puede mostrar la app dentro de un iframe de otro sitio (evita clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://*.mercadopago.com https://*.mercadopago.com.mx; object-src 'none'" },
          // El navegador no "adivina" el tipo de archivo
          { key: "X-Content-Type-Options", value: "nosniff" },
          // No se manda la URL completa a otros sitios
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // La app no usa cámara directa, micrófono ni ubicación
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
