-- 0005_vistas.sql — vistas de agregación para el dashboard ejecutivo

-- Widget 1: tendencia de sentimiento por tipo de sede (últimos 30 días, por día)
create view v_tendencia_sentimiento as
select
  date_trunc('day', c.created_at)::date as dia,
  e.sede,
  round(avg(case c.analisis_sentimiento
        when 'Positivo' then 100 when 'Neutro' then 60 else 20 end), 1) as indice_sentimiento,
  count(*) as casos
from casos_oraculo c join empleados e on e.id = c.empleado_id
where c.created_at >= current_date - interval '30 days'
group by 1, 2 order by 1;

-- Widget 2: top puntos de fricción (causas raíz desplegadas)
create view v_top_fricciones as
select causa as friccion, count(*) as total
from casos_oraculo, unnest(causas_raiz) as causa
group by causa order by total desc limit 8;

-- Widget 3: cumplimiento regulatorio de farmacéuticos regentes
create view v_cumplimiento_regentes as
select
  count(*) filter (where credenciales_sanitarias_al_dia) as al_dia,
  count(*) filter (where not credenciales_sanitarias_al_dia) as vencidas,
  count(*) filter (where fecha_vencimiento_permiso is not null
        and fecha_vencimiento_permiso <= current_date + interval '30 days'
        and fecha_vencimiento_permiso >= current_date) as por_vencer,
  count(*) as total
from empleados where rol = 'Farmacéutico Regente';

-- Widget 4: heatmap consultas por día de semana y turno
create view v_heatmap_consultas as
select
  extract(dow from c.created_at)::int as dia_semana,   -- 0=Dom ... 6=Sáb
  e.turno,
  count(*) as consultas
from casos_oraculo c join empleados e on e.id = c.empleado_id
group by 1, 2;

-- KPIs de cabecera
create view v_kpis as
select
  (select count(*) from empleados) as total_empleados,
  (select count(*) from empleados where riesgo_fuga = 'Alto') as riesgo_alto,
  (select count(*) from casos_oraculo where estado in ('Nuevo','En Análisis')) as casos_abiertos,
  (select round(avg(satisfaccion_cierre),2) from casos_oraculo where satisfaccion_cierre is not null) as csat_promedio;
