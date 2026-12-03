-- Cambio para proyectos donde schema.sql ya se ejecutó.
-- "Dar de baja" ahora oculta el producto (activo = false) en vez de borrarlo.

-- 1) Ya no se borran en cascada las solicitudes: la base impide borrar un producto que tenga solicitudes
alter table solicitudes drop constraint solicitudes_producto_id_fkey;
alter table solicitudes
  add constraint solicitudes_producto_id_fkey
  foreign key (producto_id) references productos (id) on delete restrict;

-- 2) El comprador sigue viendo el producto dado de baja en sus solicitudes
drop policy "productos lectura" on productos;
create policy "productos lectura" on productos for select
  using (
    activo
    or auth.uid() = productor_id
    or exists (select 1 from solicitudes s where s.producto_id = productos.id and s.comprador_id = auth.uid())
  );
