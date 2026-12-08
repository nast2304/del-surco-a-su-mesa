-- =============================================================
-- Seguridad y privacidad — ejecutar UNA vez en Supabase → SQL Editor
-- (para proyectos donde schema.sql ya se ejecutó; schema.sql ya lo incluye)
-- =============================================================

-- 1) Perfiles: antes cualquiera (sin sesión) podía leer TODOS los perfiles,
--    incluidos el teléfono y el municipio de los compradores.
--    Ahora se ve:
--      - tu propio perfil,
--      - el perfil de los productores (su nombre y WhatsApp aparecen en el catálogo),
--      - el perfil de la otra persona de una solicitud en la que participas
--        (el productor ve al comprador que le pidió algo, y viceversa).
drop policy if exists "perfiles lectura" on perfiles;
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

-- 2) Fotos: solo imágenes JPG, PNG o WebP de hasta 5 MB
--    (evita que se suban archivos HTML, SVG o ejecutables al bucket público)
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'fotos-productos';

-- 3) El registro limpia los datos antes de crear el perfil, para cumplir los límites del punto 4
--    (teléfono con espacios o guiones → solo dígitos; si no son 10, se guarda vacío)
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

-- 4) Límites de texto para evitar abusos (NOT VALID: no revisa los datos que ya existen)
alter table perfiles
  add constraint perfiles_nombre_largo check (char_length(nombre) between 2 and 80) not valid,
  add constraint perfiles_telefono_formato check (telefono is null or telefono ~ '^[0-9]{10}$') not valid;
alter table productos
  add constraint productos_nombre_largo check (char_length(nombre) between 2 and 80) not valid,
  add constraint productos_descripcion_largo check (descripcion is null or char_length(descripcion) <= 1000) not valid,
  add constraint productos_precio_maximo check (precio <= 100000) not valid,
  add constraint productos_disponibilidad_maxima check (disponibilidad <= 100000) not valid;
alter table solicitudes
  add constraint solicitudes_mensaje_largo check (mensaje is null or char_length(mensaje) <= 500) not valid,
  add constraint solicitudes_cantidad_maxima check (cantidad <= 100000) not valid;
