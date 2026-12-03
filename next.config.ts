import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La raíz del proyecto es esta carpeta (evita confusión con otros package-lock.json de la compu)
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // Fotos de productos guardadas en Supabase Storage
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
};

export default nextConfig;
