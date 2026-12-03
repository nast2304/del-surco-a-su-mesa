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
};

export default nextConfig;
