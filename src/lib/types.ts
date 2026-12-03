// Tipos que reflejan las tablas de supabase/schema.sql
export type Rol = "productor" | "comprador";
export type EstadoSolicitud = "pendiente" | "aceptada" | "rechazada" | "entregada";

export interface Municipio {
  id: number;
  nombre: string;
}

export interface Perfil {
  id: string;
  nombre: string;
  rol: Rol;
  telefono: string | null;
  municipio_id: number | null;
  creado_en: string;
}

export interface Producto {
  id: string;
  productor_id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  unidad: string;
  disponibilidad: number;
  foto_url: string | null;
  municipio_id: number | null;
  es_prueba: boolean;
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
}

export interface Solicitud {
  id: string;
  producto_id: string;
  comprador_id: string;
  productor_id: string;
  cantidad: number;
  mensaje: string | null;
  estado: EstadoSolicitud;
  /** null = sin pagar; si no, el estado del pago en Mercado Pago (approved, pending, rejected…) */
  pago_estado: string | null;
  pago_id: string | null;
  pago_monto: number | null;
  pagado_en: string | null;
  creado_en: string;
  actualizado_en: string;
}

export const ESTADOS: EstadoSolicitud[] = ["pendiente", "aceptada", "rechazada", "entregada"];
