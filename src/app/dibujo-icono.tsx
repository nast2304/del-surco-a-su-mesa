// Dibujo del ícono: un brote (dos hojas y tallo) sobre surcos, en los colores de la app.
// Se dibuja con SVG para no depender de fuentes ni emojis externos.
export function DibujoIcono({ tamano }: { tamano: number }) {
  return (
    <div
      style={{
        width: tamano,
        height: tamano,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#3f7d3a",
      }}
    >
      {/* Área segura del 70 % para íconos "maskable" (Android los recorta en círculo) */}
      <svg width={tamano * 0.7} height={tamano * 0.7} viewBox="0 0 100 100">
        {/* Surcos */}
        <path d="M10 78 Q50 68 90 78" stroke="#f2b632" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M18 92 Q50 84 82 92" stroke="#f2b632" strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* Tallo */}
        <path d="M50 74 L50 40" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        {/* Hojas */}
        <path d="M50 46 C30 46 18 32 18 14 C38 14 50 26 50 46 Z" fill="#ffffff" />
        <path d="M50 40 C66 40 82 30 84 12 C64 12 50 22 50 40 Z" fill="#e8f3e6" />
      </svg>
    </div>
  );
}
