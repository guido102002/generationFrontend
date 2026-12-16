--
-- Migracion para bases de datos ya creadas (Trips Barber Club)
--
-- 1. Agrega la columna "sede" que la entidad servicios espera.
-- 2. Convierte a BCrypt las contrasenas de los usuarios de prueba conocidos.
--
-- Uso:
--   psql -U postgres -h localhost -d barberclub -v ON_ERROR_STOP=1 -f migracion_bcrypt.sql
--
-- NOTA: solo se pueden migrar usuarios cuya contrasena en texto plano se conozca.
-- Para el resto, usa el endpoint de administrador para asignar una nueva
-- contrasena (se guardara cifrada automaticamente).
--

BEGIN;

ALTER TABLE public.servicios
    ADD COLUMN IF NOT EXISTS sede character varying(100);

-- Admin: Admin2026
UPDATE public.usuarios
SET password = '$2a$10$Hn0sGXPxeyq5bOzt8mJeluQwwYU3VLj20nW9AXP.JGNptZtFCHig.'
WHERE email = 'admin@tripsbarber.com';

-- Clientes de prueba: 123456
UPDATE public.usuarios
SET password = '$2a$10$7ULr6gDhnZ/RF.7JI0NeEOHXQIQE5PJ14.SfCwyMx2gRRxzTUdQp6'
WHERE email IN (
    'juan.perez@example.com',
    'maria.gomez@example.com',
    'carlos.ruiz@example.com',
    'laura.diaz@example.com'
);

COMMIT;
