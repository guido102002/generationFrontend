-- ============================================================
-- Trips Barber Club - Dump para Supabase
-- Ejecutar en el SQL Editor de Supabase sobre un proyecto vacio.
-- Codificacion: UTF-8
-- ============================================================

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: barberos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.barberos (
    id_barbero integer NOT NULL,
    nombre character varying(100) NOT NULL,
    especialidad character varying(150) NOT NULL,
    foto_url text,
    activo boolean DEFAULT true
);


--
-- Name: barberos_id_barbero_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.barberos_id_barbero_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: barberos_id_barbero_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.barberos_id_barbero_seq OWNED BY public.barberos.id_barbero;


--
-- Name: citas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.citas (
    id_cita integer NOT NULL,
    id_usuario integer NOT NULL,
    id_barbero integer NOT NULL,
    fecha date NOT NULL,
    hora time without time zone NOT NULL,
    total numeric(10,2) NOT NULL,
    estado character varying(20) DEFAULT 'PENDIENTE'::character varying,
    metodo_pago character varying(20) DEFAULT 'EFECTIVO'::character varying,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT citas_estado_check CHECK (((estado)::text = ANY (ARRAY[('PENDIENTE'::character varying)::text, ('CONFIRMADA'::character varying)::text, ('COMPLETADA'::character varying)::text, ('CANCELADA'::character varying)::text]))),
    CONSTRAINT citas_metodo_pago_check CHECK (((metodo_pago)::text = ANY (ARRAY[('EFECTIVO'::character varying)::text, ('NEQUI'::character varying)::text, ('TARJETA'::character varying)::text, ('TRANSFERENCIA'::character varying)::text])))
);


--
-- Name: citas_id_cita_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.citas_id_cita_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: citas_id_cita_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.citas_id_cita_seq OWNED BY public.citas.id_cita;


--
-- Name: detalle_citas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.detalle_citas (
    id_detalle integer NOT NULL,
    id_cita integer NOT NULL,
    id_servicio integer NOT NULL,
    precio_unitario numeric(10,2) NOT NULL
);


--
-- Name: detalle_citas_id_detalle_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.detalle_citas_id_detalle_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: detalle_citas_id_detalle_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.detalle_citas_id_detalle_seq OWNED BY public.detalle_citas.id_detalle;


--
-- Name: servicios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.servicios (
    id_servicio integer NOT NULL,
    nombre character varying(100) NOT NULL,
    tipo character varying(50) NOT NULL,
    duracion_minutos integer NOT NULL,
    precio numeric(10,2) NOT NULL,
    imagen text,
    sede character varying(100) NOT NULL
);


--
-- Name: servicios_id_servicio_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.servicios_id_servicio_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servicios_id_servicio_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.servicios_id_servicio_seq OWNED BY public.servicios.id_servicio;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id_usuario integer NOT NULL,
    nombre character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    telefono character varying(15) NOT NULL,
    password character varying(255) NOT NULL,
    rol character varying(20) DEFAULT 'CLIENTE'::character varying,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT usuarios_rol_check CHECK (((rol)::text = ANY (ARRAY[('CLIENTE'::character varying)::text, ('ADMIN'::character varying)::text])))
);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_usuario_seq OWNED BY public.usuarios.id_usuario;


--
-- Name: barberos id_barbero; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.barberos ALTER COLUMN id_barbero SET DEFAULT nextval('public.barberos_id_barbero_seq'::regclass);


--
-- Name: citas id_cita; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas ALTER COLUMN id_cita SET DEFAULT nextval('public.citas_id_cita_seq'::regclass);


--
-- Name: detalle_citas id_detalle; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.detalle_citas ALTER COLUMN id_detalle SET DEFAULT nextval('public.detalle_citas_id_detalle_seq'::regclass);


--
-- Name: servicios id_servicio; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servicios ALTER COLUMN id_servicio SET DEFAULT nextval('public.servicios_id_servicio_seq'::regclass);


--
-- Name: usuarios id_usuario; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuarios_id_usuario_seq'::regclass);


--
-- Data for Name: barberos; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.barberos (id_barbero, nombre, especialidad, foto_url, activo) VALUES (2, 'Andrés Gómez', 'Barba y afeitado', '../img/barbero2.jpg', true);
INSERT INTO public.barberos (id_barbero, nombre, especialidad, foto_url, activo) VALUES (3, 'Julián Torres', 'Color y tratamientos', '../img/barbero3.jpg', true);
INSERT INTO public.barberos (id_barbero, nombre, especialidad, foto_url, activo) VALUES (1, 'Carlos Ramírez', 'Cortes clásicos y degradados', '../img/barbero1.jpg', true);


--
-- Data for Name: citas; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (1, 2, 1, '2026-11-12', '10:00:00', 35000.00, 'COMPLETADA', 'EFECTIVO', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (2, 3, 2, '2026-11-20', '14:30:00', 45000.00, 'COMPLETADA', 'NEQUI', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (3, 4, 1, '2026-11-27', '16:00:00', 50000.00, 'CANCELADA', 'TARJETA', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (4, 5, 3, '2026-11-30', '09:00:00', 80000.00, 'COMPLETADA', 'TRANSFERENCIA', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (5, 2, 2, '2026-12-03', '11:00:00', 75000.00, 'CONFIRMADA', 'NEQUI', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (6, 3, 3, '2026-12-04', '15:30:00', 60000.00, 'PENDIENTE', 'EFECTIVO', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (7, 4, 1, '2026-12-05', '12:00:00', 60000.00, 'CONFIRMADA', 'TARJETA', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (8, 5, 2, '2026-12-07', '17:00:00', 50000.00, 'PENDIENTE', 'EFECTIVO', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (9, 2, 3, '2026-12-09', '10:30:00', 40000.00, 'PENDIENTE', 'NEQUI', '2026-12-02 15:21:48.043369');
INSERT INTO public.citas (id_cita, id_usuario, id_barbero, fecha, hora, total, estado, metodo_pago, fecha_creacion) VALUES (10, 3, 1, '2026-12-02', '13:00:00', 45000.00, 'CONFIRMADA', 'EFECTIVO', '2026-12-02 15:21:48.043369');


--
-- Data for Name: detalle_citas; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (1, 1, 1, 35000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (2, 2, 2, 25000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (3, 2, 5, 20000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (4, 3, 3, 50000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (5, 4, 7, 80000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (6, 5, 9, 75000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (7, 6, 4, 40000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (8, 6, 10, 20000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (9, 7, 1, 35000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (10, 7, 6, 25000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (11, 8, 3, 50000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (12, 9, 8, 40000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (13, 10, 2, 25000.00);
INSERT INTO public.detalle_citas (id_detalle, id_cita, id_servicio, precio_unitario) VALUES (14, 10, 5, 20000.00);


--
-- Data for Name: servicios; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (2, 'Afeitado premium', 'Barba', 30, 25000.00, '../img/afeitado-premium.webp', 'Sede Chapinero');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (4, 'Tratamiento facial', 'Tratamiento', 40, 40000.00, '../img/tratamiento-facial.webp', 'Sede Country Club');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (5, 'Perfilado de barba', 'Barba', 25, 20000.00, '../img/perfilado-barba.jpg', 'Sede Chapinero');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (7, 'Tinte de cabello', 'Tratamiento', 90, 80000.00, '../img/tinte-cabello.jpg', 'Sede Chapinero');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (8, 'Corte degradado', 'Corte', 50, 40000.00, '../img/corte-clasico.jpg', 'Sede Country Club');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (9, 'Combo premium', 'Combo', 90, 75000.00, '../img/corte-barba.jpg', 'Sede Country Club');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (12, 'Corte clasiquito', 'Corte', 45, 35000.00, '../img/corte-clasico.jpg', 'Sede Country Club');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (1, 'Corte clásico', 'Corte', 45, 35000.00, '../img/corte-clasico.jpg', 'Sede Country Club');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (3, 'Corte + barba', 'Combo', 60, 50000.00, '../img/corte-barba.jpg', 'Sede Usaquén');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (6, 'Corte infantil', 'Corte', 30, 25000.00, '../img/corte-infantil.jpg', 'Sede Usaquén');
INSERT INTO public.servicios (id_servicio, nombre, tipo, duracion_minutos, precio, imagen, sede) VALUES (10, 'Mascarilla negra', 'Tratamiento', 20, 20000.00, '../img/tratamiento-facial.webp', 'Sede Usaquén');


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol, fecha_registro) VALUES (1, 'Administrador', 'admin@tripsbarber.com', '3015047928', 'Admin2026', 'ADMIN', '2026-12-02 15:21:48.043369');
INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol, fecha_registro) VALUES (4, 'Carlos Ruiz', 'carlos.ruiz@example.com', '3105551003', '123456', 'CLIENTE', '2026-12-02 15:21:48.043369');
INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol, fecha_registro) VALUES (2, 'Juan Pérez', 'juan.perez@example.com', '3105551001', '123456', 'CLIENTE', '2026-12-02 15:21:48.043369');
INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol, fecha_registro) VALUES (3, 'María Gómez', 'maria.gomez@example.com', '3105551002', '123456', 'CLIENTE', '2026-12-02 15:21:48.043369');
INSERT INTO public.usuarios (id_usuario, nombre, email, telefono, password, rol, fecha_registro) VALUES (5, 'Laura Díaz', 'laura.diaz@example.com', '3105551004', '123456', 'CLIENTE', '2026-12-02 15:21:48.043369');


--
-- Name: barberos_id_barbero_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.barberos_id_barbero_seq', 4, true);


--
-- Name: citas_id_cita_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.citas_id_cita_seq', 14, true);


--
-- Name: detalle_citas_id_detalle_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.detalle_citas_id_detalle_seq', 17, true);


--
-- Name: servicios_id_servicio_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.servicios_id_servicio_seq', 12, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 6, true);


--
-- Name: barberos barberos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.barberos
    ADD CONSTRAINT barberos_pkey PRIMARY KEY (id_barbero);


--
-- Name: citas citas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT citas_pkey PRIMARY KEY (id_cita);


--
-- Name: detalle_citas detalle_citas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.detalle_citas
    ADD CONSTRAINT detalle_citas_pkey PRIMARY KEY (id_detalle);


--
-- Name: servicios servicios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servicios
    ADD CONSTRAINT servicios_pkey PRIMARY KEY (id_servicio);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id_usuario);


--
-- Name: citas fk_cita_barbero; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT fk_cita_barbero FOREIGN KEY (id_barbero) REFERENCES public.barberos(id_barbero);


--
-- Name: citas fk_cita_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT fk_cita_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: detalle_citas fk_detalle_cita; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.detalle_citas
    ADD CONSTRAINT fk_detalle_cita FOREIGN KEY (id_cita) REFERENCES public.citas(id_cita) ON DELETE CASCADE;


--
-- Name: detalle_citas fk_detalle_servicio; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.detalle_citas
    ADD CONSTRAINT fk_detalle_servicio FOREIGN KEY (id_servicio) REFERENCES public.servicios(id_servicio);


--
-- PostgreSQL database dump complete
--


