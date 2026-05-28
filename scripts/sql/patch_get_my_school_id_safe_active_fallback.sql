-- Patch mínimo: get_my_school_id_safe() deve retornar a escola ativa quando `profiles.school_id` estiver vazio.
-- Objetivo: destravar RLS em `school_students`/`pdi_records` durante validação no módulo PDI.

CREATE OR REPLACE FUNCTION public.get_my_school_id_safe()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(active_school_id, school_id)
  FROM public.profiles
  WHERE id = auth.uid();
$$;

