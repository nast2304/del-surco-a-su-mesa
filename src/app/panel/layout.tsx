// Panel del productor: encabezado común y dos menús ("Mis productos" y "Agregar producto")
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import PestanasPanel from "@/components/PestanasPanel";
import BannerPagina from "@/components/BannerPagina";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  if (sesion.perfil?.rol !== "productor") redirect("/catalogo");

  const supabase = await crearClienteServidor();
  const [{ count: total }, { count: pendientes }] = await Promise.all([
    supabase.from("productos").select("*", { count: "exact", head: true }).eq("productor_id", sesion.user.id),
    supabase
      .from("solicitudes")
      .select("*", { count: "exact", head: true })
      .eq("productor_id", sesion.user.id)
      .eq("estado", "pendiente"),
  ]);

  return (
    <div className="space-y-5">
      <BannerPagina titulo="Mi panel" subtitulo="Publica tu cosecha y administra tus productos.">
        <Link href="/solicitudes" className="boton-naranja rounded-xl px-4 py-2.5 text-sm font-extrabold">
          Solicitudes pendientes: {pendientes ?? 0}
        </Link>
      </BannerPagina>
      <PestanasPanel totalProductos={total ?? 0} />
      {children}
    </div>
  );
}
