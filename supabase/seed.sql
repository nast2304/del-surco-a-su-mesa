-- Datos iniciales. Ajusten la lista a los municipios de su región.
insert into municipios (nombre) values
  ('Municipio 1'),
  ('Municipio 2'),
  ('Municipio 3'),
  ('Municipio 4'),
  ('Municipio 5')
on conflict (nombre) do nothing;

-- Los productores, productos y solicitudes de prueba se crean desde la app
-- (registrarse como productor → publicar productos marcados "es_prueba").
