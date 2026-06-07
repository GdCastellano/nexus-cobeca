-- 0004_indices.sql — índices de búsqueda
create index idx_empleados_sede   on empleados(sede);
create index idx_empleados_riesgo on empleados(riesgo_fuga);
create index idx_casos_topico     on casos_oraculo(topico_principal);
create index idx_casos_estado     on casos_oraculo(estado);
create index idx_casos_empleado   on casos_oraculo(empleado_id);
create index idx_acciones_caso    on acciones_caso(caso_id);
