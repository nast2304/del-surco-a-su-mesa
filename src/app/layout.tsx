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
export const viewport: Viewport = { themeColor: "#2c7d38" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <Encabezado />
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
