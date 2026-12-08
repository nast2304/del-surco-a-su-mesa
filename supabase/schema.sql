-- =============================================================
-- Del surco a su mesa — esquema de base de datos (Supabase/Postgres)
-- Ejecutar en Supabase → SQL Editor, en este orden: schema.sql, seed.sql
-- =============================================================

-- ---------- Tipos ----------
create type rol_usuario as enum ('productor', 'comprador');
create type estado_solicitud as enum ('pendiente', 'aceptada', 'rechazada', 'entregada');

-- ---------- Municipios ----------
create table municipios (
  id     serial primary key,
  nombre text not null unique
);

-- ---------- Perfiles (1 a 1 con auth.users) ----------
create table perfiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  nombre        text not null,
  rol           rol_usuario not null,
  telefono      text,               -- para el botón de WhatsApp
  municipio_id  int references municipios (id),
  creado_en     timestamptz not null default now()
);

-- Crea el perfil automáticamente al registrarse.
-- El formulario de registro manda nombre, rol, telefono y municipio_id en options.data
-- Limpia los datos: nombre de 2 a 80 letras, teléfono solo si son 10 dígitos
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  nombre_limpio text := left(trim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), 80);
  telefono_limpio text := regexp_replace(coalesce(new.raw_user_meta_data ->> 'telefono', ''), '\D', '', 'g');
begin
  insert into public.perfiles (id, nombre, rol, telefono, municipio_id)
  values (
    new.id,
    case when char_length(nombre_limpio) >= 2 then nombre_limpio else 'Sin nombre' end,
    coalesce((new.raw_user_meta_data ->> 'rol')::rol_usuario, 'comprador'),
    case when telefono_limpio ~ '^[0-9]{10}$' then telefono_limpio else null end,
    nullif(new.raw_user_meta_data ->> 'municipio_id', '')::int
  );
  return new;
end;
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- ---------- Productos ----------
create table productos (
  id              uuid primary key default gen_random_uuid(),
  productor_id    uuid not null references perfiles (id) on delete cascade,
  nombre          text not null,
  descripcion     text,
  precio          numeric(10, 2) not null check (precio >= 0),
  unidad          text not null default 'kg',          -- kg, pieza, caja, litro...
  disponibilidad  int not null default 0 check (disponibilidad >= 0),
  foto_url        text,
  municipio_id    int references municipios (id),
  es_prueba       boolean not null default true,       -- regla del reto: datos de prueba identificados
  activo          boolean not null default true,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index productos_busqueda_idx on productos using gin (to_tsvector('spanish', nombre || ' ' || coalesce(descripcion, '')));
create index productos_municipio_idx on productos (municipio_id);

-- ---------- Solicitudes (pedido / contacto) ----------
create table solicitudes (
  id              uuid primary key default gen_random_uuid(),
  -- restrict: no se puede borrar un producto con solicitudes (se "da de baja" con activo = false)
  producto_id     uuid not null references productos (id) on delete restrict,
  comprador_id    uuid not null references perfiles (id) on delete cascade,
  productor_id    uuid not null references perfiles (id) on delete cascade,
  cantidad        int not null check (cantidad > 0),
  mensaje         text,
  estado          estado_solicitud not null default 'pendiente',
  -- Pago con Mercado Pago (solo lo escribe el servidor al confirmar el pago)
  pago_estado     text,                                  -- null = sin pagar; approved, pending, rejected...
  pago_id         text,
  pago_monto      numeric(10, 2),
  pagado_en       timestamptz,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index solicitudes_productor_idx on solicitudes (productor_id, estado);
create index solicitudes_comprador_idx on solicitudes (comprador_id);

-- ---------- actualizado_en automático ----------
create function public.tocar_actualizado()
returns trigger language plpgsql as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

create trigger productos_actualizado before update on productos
  for each row execute function public.tocar_actualizado();
create trigger solicitudes_actualizado before update on solicitudes
  for each row execute function public.tocar_actualizado();

-- =============================================================
-- Permisos de la API (los proyectos nuevos de Supabase ya no los dan solos).
-- RLS (abajo) sigue decidiendo QUÉ filas ve o cambia cada usuario.
-- Si ya corriste este archivo sin esta parte, ejecuta solo supabase/permisos.sql
-- =============================================================
grant usage on schema public to anon, authenticated;
grant select on municipios, perfiles, productos, solicitudes to anon, authenticated;
grant update on perfiles to authenticated;
grant insert, update, delete on productos to authenticated;
grant insert on solicitudes to authenticated;
-- Con la sesión normal solo se cambia "estado"; las columnas del pago las escribe el servidor
grant update (estado) on solicitudes to authenticated;

-- =============================================================
-- Seguridad por filas (RLS)
-- =============================================================
alter table municipios  enable row level security;
alter table perfiles    enable row level security;
alter table productos   enable row level security;
alter table solicitudes enable row level security;

-- Municipios: lectura pública
create policy "municipios lectura" on municipios for select using (true);

-- Perfiles: cada quien ve el suyo; los productores son públicos (nombre/WhatsApp en el catálogo);
-- los datos de un comprador solo los ve el productor al que le hizo una solicitud. Edición solo propia
create policy "perfiles lectura" on perfiles for select
  using (
    auth.uid() = id
    or rol = 'productor'
    or exists (
      select 1 from solicitudes s
      where (s.comprador_id = perfiles.id and s.productor_id = auth.uid())
         or (s.productor_id = perfiles.id and s.comprador_id = auth.uid())
    )
  );
create policy "perfiles editar propio" on perfiles for update using (auth.uid() = id);

-- Productos: cualquiera ve los activos; el productor ve y administra los suyos;
-- el comprador sigue viendo los productos dados de baja de los que tiene solicitudes
create policy "productos lectura" on productos for select
  using (
    activo
    or auth.uid() = productor_id
    or exists (select 1 from solicitudes s where s.producto_id = productos.id and s.comprador_id = auth.uid())
  );
create policy "productos alta" on productos for insert
  with check (
    auth.uid() = productor_id
    and exists (select 1 from perfiles where id = auth.uid() and rol = 'productor')
  );
create policy "productos edicion" on productos for update using (auth.uid() = productor_id);
create policy "productos baja" on productos for delete using (auth.uid() = productor_id);

-- Solicitudes: las ven comprador y productor involucrados
create policy "solicitudes lectura" on solicitudes for select
  using (auth.uid() in (comprador_id, productor_id));
create policy "solicitudes crear" on solicitudes for insert
  with check (
    auth.uid() = comprador_id
    and exists (select 1 from perfiles where id = auth.uid() and rol = 'comprador')
    and productor_id = (select p.productor_id from productos p where p.id = producto_id)
  );
-- Solo el productor cambia el estado
create policy "solicitudes estado" on solicitudes for update using (auth.uid() = productor_id);

-- =============================================================
-- Storage: fotos de productos
-- =============================================================
-- Solo imágenes JPG, PNG o WebP de hasta 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-productos', 'fotos-productos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "fotos lectura" on storage.objects for select
  using (bucket_id = 'fotos-productos');
-- Cada productor sube a una carpeta con su id: fotos-productos/<uid>/archivo.jpg
create policy "fotos subir" on storage.objects for insert
  with check (bucket_id = 'fotos-productos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos borrar" on storage.objects for delete
  using (bucket_id = 'fotos-productos' and (storage.foldername(name))[1] = auth.uid()::text);

-- =============================================================
-- Límites de texto y números (evitan abusos)
-- =============================================================
alter table perfiles
  add constraint perfiles_nombre_largo check (char_length(nombre) between 2 and 80),
  add constraint perfiles_telefono_formato check (telefono is null or telefono ~ '^[0-9]{10}$');
alter table productos
  add constraint productos_nombre_largo check (char_length(nombre) between 2 and 80),
  add constraint productos_descripcion_largo check (descripcion is null or char_length(descripcion) <= 1000),
  add constraint productos_precio_maximo check (precio <= 100000),
  add constraint productos_disponibilidad_maxima check (disponibilidad <= 100000);
alter table solicitudes
  add constraint solicitudes_mensaje_largo check (mensaje is null or char_length(mensaje) <= 500),
  add constraint solicitudes_cantidad_maxima check (cantidad <= 100000);
