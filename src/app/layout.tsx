import type { Metadata } from "next";
import Encabezado from "@/components/Encabezado";
import "./globals.css";

export const metadata: Metadata = {
  title: "Del surco a su mesa",
  description: "Conectamos a pequeños productores con compradores de su región.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <Encabezado />
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
