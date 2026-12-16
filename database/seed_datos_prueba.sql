--
-- Datos de prueba para databasebarber (Trips Barber Club)
-- Uso:
--   psql -U postgres -h localhost -d databasebarber -v ON_ERROR_STOP=1 -f seed_datos_prueba.sql
--
-- Es idempotente: vacía las tablas y vuelve a insertar los mismos datos.
--

BEGIN;

TRUNCATE TABLE public.detalle_citas, public.citas, public.servicios, public.barberos, public.usuarios
    RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------------
-- USUARIOS
-- El backend todavía usa cifrado de contraseñas, así que estan cifradas con BCrypt.
-- Admin: admin@tripsbarber.com / Admin2026  (mismas credenciales del frontend)
-- ---------------------------------------------------------------------------
INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol) VALUES
    (1, 'Administrador',      'admin@tripsbarber.com',   '3015047928', '$2a$10$Hn0sGXPxeyq5bOzt8mJeluQwwYU3VLj20nW9AXP.JGNptZtFCHig.', 'ADMIN'),
    (2, 'Juan Pérez',         'juan.perez@example.com',  '3105551001', '$2a$10$7ULr6gDhnZ/RF.7JI0NeEOHXQIQE5PJ14.SfCwyMx2gRRxzTUdQp6',    'CLIENTE'),
    (3, 'María Gómez',        'maria.gomez@example.com', '3105551002', '$2a$10$7ULr6gDhnZ/RF.7JI0NeEOHXQIQE5PJ14.SfCwyMx2gRRxzTUdQp6',    'CLIENTE'),
    (4, 'Carlos Ruiz',        'carlos.ruiz@example.com', '3105551003', '$2a$10$7ULr6gDhnZ/RF.7JI0NeEOHXQIQE5PJ14.SfCwyMx2gRRxzTUdQp6',    'CLIENTE'),
    (5, 'Laura Díaz',         'laura.diaz@example.com',  '3105551004', '$2a$10$7ULr6gDhnZ/RF.7JI0NeEOHXQIQE5PJ14.SfCwyMx2gRRxzTUdQp6',    'CLIENTE');

-- ---------------------------------------------------------------------------
-- BARBEROS
-- ---------------------------------------------------------------------------
INSERT INTO public.barberos (id_barbero, nombre, especialidad, foto_url, activo) VALUES
    (1, 'Carlos Ramírez', 'Cortes clásicos y degradados', '../img/barbero1.jpg', true),
    (2, 'Andrés Gómez',   'Barba y afeitado',             '../img/barbero2.jpg', true),
    (3, 'Julián Torres',  'Color y tratamientos',         '../img/barbero3.jpg', true);

-- ---------------------------------------------------------------------------
-- SERVICIOS (los mismos del catálogo del frontend)
-- ---------------------------------------------------------------------------
    INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES
    (1,  'Corte clásico',       'Corte',       45, 35000, '../img/corte-clasico.jpg',      'Sede Country Club'),
    (2,  'Afeitado premium',    'Barba',       30, 25000, '../img/afeitado-premium.webp',  'Sede Chapinero'),
    (3,  'Corte + barba',       'Combo',       60, 50000, '../img/corte-barba.jpg',        'Sede Usaquen'),
    (4,  'Tratamiento facial',  'Tratamiento', 40, 40000, '../img/tratamiento-facial.webp','Sede Country Club'),
    (5,  'Perfilado de barba',  'Barba',       25, 20000, '../img/perfilado-barba.jpg',    'Sede Chapinero'),
    (6,  'Corte infantil',      'Corte',       30, 25000, '../img/corte-infantil.jpg',     'Sede Usaquen'),
    (7,  'Tinte de cabello',    'Tratamiento', 90, 80000, '../img/tinte-cabello.jpg',      'Sede Chapinero'),
    (8,  'Corte degradado',     'Corte',       50, 40000, '../img/corte-clasico.jpg',      'Sede Country Club'),
    (9,  'Combo premium',       'Combo',       90, 75000, '../img/corte-barba.jpg',        'Sede Country Club'),
    (10, 'Mascarilla negra',    'Tratamiento', 20, 20000, '../img/tratamiento-facial.webp','Sede Usaquen');

-- ---------------------------------------------------------------------------
-- CITAS (fechas relativas a hoy, para que siempre haya pasadas y futuras)
-- ---------------------------------------------------------------------------
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago) VALUES
    (1,  2, 1, CURRENT_DATE - 20, '10:00', 35000, 'COMPLETADA', 'EFECTIVO'),
    (2,  3, 2, CURRENT_DATE - 12, '14:30', 45000, 'COMPLETADA', 'NEQUI'),
    (3,  4, 1, CURRENT_DATE -  5, '16:00', 50000, 'CANCELADA',  'TARJETA'),
    (4,  5, 3, CURRENT_DATE -  2, '09:00', 80000, 'COMPLETADA', 'TRANSFERENCIA'),
    (5,  2, 2, CURRENT_DATE +  1, '11:00', 75000, 'CONFIRMADA', 'NEQUI'),
    (6,  3, 3, CURRENT_DATE +  2, '15:30', 60000, 'PENDIENTE',  'EFECTIVO'),
    (7,  4, 1, CURRENT_DATE +  3, '12:00', 60000, 'CONFIRMADA', 'TARJETA'),
    (8,  5, 2, CURRENT_DATE +  5, '17:00', 50000, 'PENDIENTE',  'EFECTIVO'),
    (9,  2, 3, CURRENT_DATE +  7, '10:30', 40000, 'PENDIENTE',  'NEQUI'),
    (10, 3, 1, CURRENT_DATE,      '13:00', 45000, 'CONFIRMADA', 'EFECTIVO');

-- ---------------------------------------------------------------------------
-- DETALLE DE CITAS (el total de cada cita = suma de sus detalles)
-- ---------------------------------------------------------------------------
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES
    (1,  1,  1, 35000),  -- Corte clásico
    (2,  2,  2, 25000),  -- Afeitado premium
    (3,  2,  5, 20000),  -- Perfilado de barba
    (4,  3,  3, 50000),  -- Corte + barba
    (5,  4,  7, 80000),  -- Tinte de cabello
    (6,  5,  9, 75000),  -- Combo premium
    (7,  6,  4, 40000),  -- Tratamiento facial
    (8,  6, 10, 20000),  -- Mascarilla negra
    (9,  7,  1, 35000),  -- Corte clásico
    (10, 7,  6, 25000),  -- Corte infantil
    (11, 8,  3, 50000),  -- Corte + barba
    (12, 9,  8, 40000),  -- Corte degradado
    (13, 10, 2, 25000),  -- Afeitado premium
    (14, 10, 5, 20000);  -- Perfilado de barba

-- ---------------------------------------------------------------------------
-- Ajustar secuencias para que los próximos INSERT no choquen con estos IDs
-- ---------------------------------------------------------------------------
SELECT pg_catalog.setval('public.usuarios_id_usuario_seq',       5,  true);
SELECT pg_catalog.setval('public.barberos_id_barbero_seq',       3,  true);
SELECT pg_catalog.setval('public.servicios_id_servicio_seq',     10, true);
SELECT pg_catalog.setval('public.citas_id_cita_seq',             10, true);
SELECT pg_catalog.setval('public.detalle_citas_id_detalle_seq',  14, true);

COMMIT;
