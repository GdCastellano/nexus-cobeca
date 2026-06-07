-- 0002_enums.sql — tipos de dominio
create type tipo_sede_enum    as enum ('Corporativo', 'Centro de Distribución', 'Farmacia SAAS');
create type rol_empleado_enum as enum ('Administrativo', 'Operador de Almacén', 'Farmacéutico Regente', 'Cajero');
create type riesgo_fuga_enum  as enum ('Bajo', 'Medio', 'Alto');
create type estado_caso_enum  as enum ('Nuevo', 'En Análisis', 'En Seguimiento', 'Resuelto', 'Verificado');
