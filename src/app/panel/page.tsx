// Panel del productor — menú "Mis productos": lo que ya está publicado (editar, dar de baja, volver a publicar)
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { crearClienteServidor, obtenerSesion } from "@/lib/supabase/server";
import EtiquetaPrueba from "@/components/EtiquetaPrueba";
import BotonEnviar from "@/components/BotonEnviar";
import type { Producto } from "@/lib/types";

type Props = { searchParams: Promise<{ publicado?: string }> };

export default async function MisProductos({ searchParams }: Props) {
  const { publicado } = await searchParams;
  // El layout y la página se ejecutan en paralelo: cada uno revisa la sesión
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/login");
  if (sesion.perfil?.rol !== "productor") redirect("/catalogo");
  const supabase = await crearClienteServidor();
  const { data } = await supabase
    .from("productos")
    .select("*")
    .eq("productor_id", sesion.user.id)
    .order("activo", { ascending: false })
    .order("creado_en", { ascending: false });
  const productos = (data ?? []) as Producto[];

  // "Dar de baja" solo oculta el producto del catálogo (activo = false).
  // No se borra para no perder las solicitudes que ya tiene.
  async function cambiarPublicacion(formData: FormData) {
    "use server";
    const supabase = await crearClienteServidor();
    await supabase
      .from("productos")
      .update({ activo: formData.get("activo") === "true" })
      .eq("id", String(formData.get("id")));
    revalidatePath("/panel", "layout");
    revalidatePath("/catalogo");
  }

  return (
    <div className="space-y-3">
      {publicado && (
        <p role="status" className="rounded-lg bg-surco-claro px-4 py-3 text-sm text-surco">
          ✅ <strong>{publicado}</strong> ya está publicado en el catálogo.
        </p>
      )}

      {productos.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white/60 p-10 text-center">
          <p className="text-4xl">🌱</p>
          <p className="mt-2 text-stone-600">Todavía no has publicado productos.</p>
          <Link href="/panel/nuevo" className="mt-4 inline-block rounded-lg bg-surco px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-surco-oscuro">
            Agregar mi primer producto
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {productos.map((p) => (
            <li
              key={p.id}
              className={`flex flex-wrap items-center gap-3 rounded-2xl p-3 shadow-sm ring-1 ring-stone-200 ${
                p.activo ? "bg-white" : "bg-stone-100 text-stone-500"
              }`}
            >
              {p.foto_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.foto_url}
                  alt=""
                  className={`h-16 w-16 shrink-0 rounded-xl object-cover ${p.activo ? "" : "opacity-50 grayscale"}`}
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-surco-claro text-2xl">
                  🥬
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {p.nombre}
                  {!p.activo && <span className="ml-2 text-xs font-normal">(dado de baja, no aparece en el catálogo)</span>}
                </p>
                <p className="text-sm text-stone-500">
                  ${p.precio} / {p.unidad} · {p.disponibilidad} disponibles
                </p>
                {p.es_prueba && <EtiquetaPrueba />}
              </div>
              <div className="flex gap-2">
                <Link href={`/panel/editar/${p.id}`} className="rounded-lg px-3 py-1 text-sm font-semibold text-surco ring-1 ring-surco transition hover:bg-surco-claro">
                  Editar
                </Link>
                <form action={cambiarPublicacion}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="activo" value={String(!p.activo)} />
                  {p.activo ? (
                    <BotonEnviar textoCargando="Quitando…" className="!bg-white px-3 !py-1 text-sm !text-red-600 ring-1 ring-red-300">
                      Dar de baja
                    </BotonEnviar>
                  ) : (
                    <BotonEnviar textoCargando="Publicando…" className="px-3 !py-1 text-sm">
                      Volver a publicar
                    </BotonEnviar>
                  )}
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
