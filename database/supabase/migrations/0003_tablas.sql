-- 0003_tablas.sql — tablas principales

create table empleados (
    id serial primary key,
    nombre varchar(100) not null,
    correo varchar(100) unique not null,
    sede tipo_sede_enum not null,
    sucursal varchar(80) not null default 'Sede Principal',
    rol rol_empleado_enum not null,
    turno varchar(20) default 'Diurno',            -- Diurno, Nocturno, Rotativo
    antiguedad_meses int not null,
    salario numeric(10,2) not null,
    satisfaccion_laboral int check (satisfaccion_laboral between 1 and 10),
    credenciales_sanitarias_al_dia boolean default true,
    fecha_vencimiento_permiso date,
    dias_vacaciones_disponibles int default 15,
    riesgo_fuga riesgo_fuga_enum default 'Bajo',
    score_fuga_predictivo numeric(5,2) default 0.00,
    created_at timestamptz default current_timestamp
);

create table documentos_politica (
    id serial primary key,
    titulo varchar(120) not null,
    seccion varchar(120) not null,
    categoria varchar(50) not null,                -- Beneficios, Sanitario, Turnos, TI, Nómina
    contenido text not null,
    embedding vector(768),                          -- nullable; RAG por embeddings el día D
    created_at timestamptz default current_timestamp
);

create table casos_oraculo (
    id uuid primary key default gen_random_uuid(),
    empleado_id int references empleados(id) on delete cascade,
    canal_origen varchar(30) not null,             -- Web Chat, Gmail, Redes Sociales, Farmacia Física
    pregunta_completa text not null,
    analisis_sentimiento varchar(20) not null,     -- Positivo, Neutro, Negativo
    topico_principal varchar(50) not null,         -- Nómina, Siniestros/Salud, Turnos, TI, Infraestructura
    causas_raiz text[] not null,                   -- {'papeleo','lentitud'}
    respuesta_ia text not null,
    fuente_manual_citada varchar(120),
    estado estado_caso_enum default 'Nuevo',
    tiempo_respuesta_segundos int default 0,
    satisfaccion_cierre int check (satisfaccion_cierre between 1 and 5),
    comentario_cierre text,
    recomendacion_mejora text,                     -- hito 5 del case journey
    created_at timestamptz default current_timestamp
);

create table acciones_caso (
    id uuid primary key default gen_random_uuid(),
    caso_id uuid references casos_oraculo(id) on delete cascade,
    tipo_accion varchar(40) not null,              -- Crear Ticket, Notificar Supervisor, Aprobar y Archivar, Enviar Encuesta
    responsable varchar(100) not null,
    payload jsonb,
    resultado varchar(30) default 'Despachado',    -- Despachado, Confirmado, Error
    created_at timestamptz default current_timestamp
);
