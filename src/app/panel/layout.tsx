// Panel del productor: encabezado común y dos menús ("Mis productos" y "Agregar producto")
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import PestanasPanel from "@/components/PestanasPanel";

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-tierra">Mi panel</h1>
        <Link href="/solicitudes" className="rounded-full bg-maiz px-4 py-2 text-sm font-semibold text-tierra shadow-sm transition hover:brightness-105">
          Solicitudes pendientes: {pendientes ?? 0}
        </Link>
      </div>
      <PestanasPanel totalProductos={total ?? 0} />
      {children}
    </div>
  );
}
