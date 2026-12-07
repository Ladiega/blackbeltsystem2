-- ============================================
-- Black Belt System - Grados 0 a 4
-- Ejecutar en: Supabase SQL Editor
-- Permite el grado 0 (cinturón sin grados) además de 1-4
-- ============================================

-- 1. Quitar la restricción anterior (grado >= 1)
ALTER TABLE alumnos DROP CONSTRAINT IF EXISTS alumnos_grado_check;

-- 2. Nueva restricción: grados del 0 al 4
ALTER TABLE alumnos
  ADD CONSTRAINT alumnos_grado_check CHECK (grado >= 0 AND grado <= 4);

-- 3. Los alumnos nuevos inician en 0° grado
ALTER TABLE alumnos ALTER COLUMN grado SET DEFAULT 0;
