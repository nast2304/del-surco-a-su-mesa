-- Pasarela de pago (Mercado Pago) para proyectos donde schema.sql ya se ejecutó.
-- Ejecutar una sola vez en Supabase → SQL Editor.

-- 1) Datos del pago en cada solicitud
alter table solicitudes
  add column if not exists pago_estado text,          -- null = sin pagar; approved, pending, rejected... (estado de Mercado Pago)
  add column if not exists pago_id     text,          -- id del pago en Mercado Pago
  add column if not exists pago_monto  numeric(10, 2),
  add column if not exists pagado_en   timestamptz;

-- 2) Seguridad: con la sesión normal solo se puede cambiar "estado".
--    Las columnas del pago solo las escribe el servidor (clave service_role)
--    después de confirmar el pago con Mercado Pago, así nadie puede marcarse como "pagado".
revoke update on solicitudes from authenticated;
grant update (estado) on solicitudes to authenticated;
