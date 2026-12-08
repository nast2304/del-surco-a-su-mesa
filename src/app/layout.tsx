import type { Metadata, Viewport } from "next";
import Encabezado from "@/components/Encabezado";
import RegistrarServiceWorker from "@/components/RegistrarServiceWorker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Del surco a su mesa",
  description: "Conectamos a pequeños productores con compradores de su región.",
  applicationName: "Del surco a su mesa",
  // En iPhone, al agregarla a la pantalla de inicio se abre sin la barra del navegador
  appleWebApp: { capable: true, title: "Del surco", statusBarStyle: "default" },
};

// Color de la barra del navegador / de la app instalada
export const viewport: Viewport = { themeColor: "#1f5a36" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        {/* Letras: Lexend (títulos) y Nunito Sans (texto) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lexend:wght@600;700&family=Nunito+Sans:wght@400;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen overflow-x-clip">
        <Encabezado />
        <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">{children}</main>
        <footer className="pb-10 text-center text-sm text-stone-500">
          Proyecto para el Hackathon Alquicolibrí · Reto &quot;Del campo al mercado&quot; ·{" "}
          <a href="/privacidad" className="underline hover:text-surco">
            Aviso de privacidad
          </a>
        </footer>
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
