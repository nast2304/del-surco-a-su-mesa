// Encabezado de página con el paisaje del campo de fondo (Catálogo, Solicitudes, Mi panel…)
export default function BannerPagina({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo?: React.ReactNode;
  children?: React.ReactNode; // acciones a la derecha (botones, enlaces)
}) {
  return (
    <div className="fondo-paisaje flex flex-wrap items-end justify-between gap-3 overflow-hidden rounded-3xl px-6 py-7 text-white shadow-tarjeta-alta [background-position:center_78%] sm:px-7">
      <div>
        <h1 className="text-[clamp(24px,3vw,32px)] font-bold">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-[#d6eadb]">{subtitulo}</p>}
      </div>
      {children}
    </div>
  );
}
