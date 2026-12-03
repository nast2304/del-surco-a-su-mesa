-- Arreglo para proyectos donde schema.sql ya se ejecutó sin los permisos de la API.
-- Error que corrige: "permission denied for table ..." (código 42501).
-- RLS sigue decidiendo QUÉ filas ve o cambia cada usuario.
grant usage on schema public to anon, authenticated;
grant select on municipios, perfiles, productos, solicitudes to anon, authenticated;
grant update on perfiles to authenticated;
grant insert, update, delete on productos to authenticated;
grant insert on solicitudes to authenticated;
grant update (estado) on solicitudes to authenticated;  -- las columnas del pago solo las escribe el servidor
