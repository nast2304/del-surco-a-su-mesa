// Campos del formulario de producto, compartidos por "Publicar" (/panel) y "Editar" (/panel/editar/[id])
import type { Producto } from "@/lib/types";

export const UNIDADES = ["kg", "pieza", "caja", "manojo", "costal", "litro", "docena"];

// min-w-0 + w-full evitan que el campo de archivo ensanche la página en celular
const etiqueta = "flex min-w-0 flex-col gap-1 text-sm font-medium text-stone-700";
const campo = "w-full min-w-0 rounded border p-2 font-normal text-stone-900";

export default function CamposProducto({ producto }: { producto?: Producto }) {
  // Si el producto tiene una unidad que no está en la lista, se conserva como opción
  const unidades =
    producto && !UNIDADES.includes(producto.unidad) ? [producto.unidad, ...UNIDADES] : UNIDADES;

  return (
    <>
      <label className={etiqueta + " sm:col-span-2"}>
        Nombre del producto
        <input name="nombre" required defaultValue={producto?.nombre} placeholder="Ej. Jitomate saladet" className={campo} />
      </label>
      <label className={etiqueta + " sm:col-span-2"}>
        Descripción
        <textarea
          name="descripcion"
          defaultValue={producto?.descripcion ?? ""}
          placeholder="Ej. Cosecha de esta semana, sin químicos"
          className={campo}
        />
      </label>
      <label className={etiqueta}>
        Precio (MXN)
        <input
          name="precio"
          type="number"
          inputMode="decimal"
          step="0.01"
          min={0}
          required
          defaultValue={producto?.precio}
          placeholder="Ej. 25"
          className={campo}
        />
      </label>
      <label className={etiqueta}>
        Se vende por
        <select name="unidad" defaultValue={producto?.unidad ?? "kg"} className={campo}>
          {unidades.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </label>
      <label className={etiqueta}>
        Cantidad disponible
        <input
          name="disponibilidad"
          type="number"
          inputMode="numeric"
          min={0}
          required
          defaultValue={producto?.disponibilidad}
          placeholder="Ej. 80"
          className={campo}
        />
      </label>
      <label className={etiqueta}>
        {producto?.foto_url ? "Cambiar foto (opcional)" : "Foto (opcional)"}
        <input
          name="foto"
          type="file"
          accept="image/*"
          className={campo + " text-sm file:mr-2 file:rounded file:border-0 file:bg-surco-claro file:px-2 file:py-1"}
        />
      </label>
    </>
  );
}
