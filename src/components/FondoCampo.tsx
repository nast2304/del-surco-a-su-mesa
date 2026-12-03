// Fondo decorativo: sol, cielo suave y colinas con surcos al pie de la pantalla.
// Es solo visual: queda detrás de todo (-z-10), no recibe clics y los lectores de pantalla lo ignoran.
export default function FondoCampo() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Cielo: degradado de crema a un verde muy claro */}
      <div className="absolute inset-0 bg-linear-to-b from-[#fdfaf2] via-crema to-[#eef4e6]" />

      {/* Sol con resplandor */}
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-maiz/25 blur-3xl" />
      <div className="absolute right-10 top-16 hidden h-24 w-24 rounded-full bg-maiz/30 blur-md sm:block" />

      {/* Manchas suaves de color */}
      <div className="absolute -left-32 top-1/4 h-[28rem] w-[28rem] rounded-full bg-surco/10 blur-3xl" />

      {/* Patrón de puntitos muy tenue (textura de papel) */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(rgb(107 68 35 / 0.12) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Colinas con surcos */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[18vh] min-h-28 w-full sm:h-[26vh] sm:min-h-40"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="colina-atras" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fae6a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7fae6a" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="colina-medio" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f7d3a" stopOpacity="0.32" />
            <stop offset="1" stopColor="#3f7d3a" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="tierra" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a5a2e" stopOpacity="0.30" />
            <stop offset="1" stopColor="#6b4423" stopOpacity="0.38" />
          </linearGradient>
        </defs>

        {/* Colina del fondo */}
        <path d="M0 150 C 240 70 420 90 640 130 S 1080 60 1440 120 V320 H0 Z" fill="url(#colina-atras)" />
        {/* Colina de en medio */}
        <path d="M0 210 C 300 140 520 170 760 200 S 1200 150 1440 190 V320 H0 Z" fill="url(#colina-medio)" />
        {/* Tierra arada del frente */}
        <path d="M0 260 C 360 220 720 240 1080 250 S 1340 235 1440 245 V320 H0 Z" fill="url(#tierra)" />

        {/* Surcos: curvas que siguen la forma de la tierra */}
        <g fill="none" stroke="#6b4423" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round">
          <path d="M0 275 C 360 240 720 258 1080 266 S 1340 252 1440 262" />
          <path d="M0 290 C 360 258 720 274 1080 282 S 1340 270 1440 278" />
          <path d="M0 305 C 360 276 720 290 1080 298 S 1340 288 1440 294" />
        </g>

        {/* Brotes sobre la colina de en medio */}
        <g fill="#3f7d3a" fillOpacity="0.35">
          {[120, 300, 520, 860, 1040, 1260].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${i % 2 ? 182 : 176})`}
              d="M0 0 C -2 -10 -10 -14 -16 -12 C -12 -6 -6 -2 0 0 Z M0 0 C 2 -12 10 -18 18 -16 C 14 -8 6 -2 0 0 Z M-1 0 h2 v10 h-2 Z"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
