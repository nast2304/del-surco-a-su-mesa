-- Municipios de la región (Estado de México).
-- El orden importa: los id 1 a 5 se asignan en este orden.
insert into municipios (nombre) values
  ('Sultepec'),
  ('Texcaltitlán'),
  ('Almoloya de Alquisiras'),
  ('Coatepec Harinas'),
  ('Zacualpan')
on conflict (nombre) do nothing;

-- Los productores, productos y solicitudes de prueba se crean desde la app
-- (registrarse como productor → publicar productos marcados "es_prueba").
