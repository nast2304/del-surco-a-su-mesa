"use client";

import { useEffect } from "react";

// Registra public/sw.js para que el navegador ofrezca "Instalar app"
export default function RegistrarServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((e) => console.error("Service worker:", e));
    }
  }, []);
  return null;
}
