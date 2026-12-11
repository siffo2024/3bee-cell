-- ============================================================================
-- 3BEE CELL — Mise à niveau incrémentale v2 (Sans perte de données)
-- ============================================================================
-- Exécutez ce script dans : Supabase Dashboard -> SQL Editor -> New Query
-- 1. Ajoute la colonne `skills` à `public.profiles`
-- 2. Met à jour le trigger `handle_new_user()` pour enregistrer `skills`
-- 3. Met à jour `get_public_members()` pour exposer `skills` en sécurité
-- 4. Met à jour / insère les 6 cellules officielles de 3BEE CELL et migre
--    proprement tout profil lié aux anciennes cellules de démonstration
-- ============================================================================

-- 1. Ajouter la colonne `skills` (compétences / مهاراتك) sur profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS skills text;

-- 2. Mettre à jour le trigger de création automatique de profil
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cell_id uuid;
  v_raw_cell text;
  v_full_name text;
BEGIN
  v_raw_cell := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'cell_id', '')), '');
  IF v_raw_cell IS NOT NULL AND v_raw_cell ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    SELECT id INTO v_cell_id FROM public.cells WHERE id = v_raw_cell::uuid;
  END IF;

  v_full_name := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), '');
  IF v_full_name IS NULL THEN
    v_full_name := SPLIT_PART(COALESCE(NEW.email, 'Membre 3BEE CELL'), '@', 1);
  END IF;

  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    academic_year,
    specialty,
    skills,
    cell_id,
    avatar_url,
    role,
    status
  )
  VALUES (
    NEW.id,
    v_full_name,
    COALESCE(NEW.email, ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'academic_year', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'specialty', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'skills', '')), ''),
    v_cell_id,
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')), ''),
    'member',
    'pending'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- 3. Mettre à jour l'annuaire public `get_public_members()` pour inclure `skills`
DROP FUNCTION IF EXISTS public.get_public_members();
CREATE FUNCTION public.get_public_members()
RETURNS TABLE (
  id uuid,
  member_code text,
  full_name text,
  academic_year text,
  specialty text,
  skills text,
  avatar_url text,
  cell_id uuid,
  cell_name text,
  cell_slug text,
  cell_color text,
  joined_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT
    p.id,
    p.member_code,
    p.full_name,
    p.academic_year,
    p.specialty,
    p.skills,
    p.avatar_url,
    c.id AS cell_id,
    c.name AS cell_name,
    c.slug AS cell_slug,
    c.accent_color AS cell_color,
    COALESCE(p.approved_at, p.created_at) AS joined_at
  FROM public.profiles p
  LEFT JOIN public.cells c ON c.id = p.cell_id
  WHERE p.status = 'approved'
  ORDER BY p.full_name ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_members() TO anon, authenticated;

-- 4. Insérer / mettre à jour les 6 cellules officielles de 3BEE CELL
--    (Sans écraser les liens de groupe Instagram déjà personnalisés)
INSERT INTO public.cells (
  slug,
  name,
  short_description,
  mission,
  icon,
  accent_color,
  lead_name,
  whatsapp_link,
  display_order
)
VALUES
  (
    'scientifique-recherche',
    'Cellule scientifique et recherche',
    'البحث العلمي، إعداد المحتوى، المحاضرات والأيام الدراسية.',
    'القيام بالبحث العلمي، إعداد المحتوى الأكاديمي والتوعوي، وتنظيم المحاضرات والأيام الدراسية العلمية.',
    'Dna',
    'emerald',
    'بلمعطي صفاء',
    'https://instagram.com/3bee.cell',
    1
  ),
  (
    'formation',
    'Cellule formation',
    'الورشات، الدورات، وتطوير مهارات الطلبة.',
    'تصميم وتنظيم الورشات العملية والدورات التكوينية لتطوير الكفاءات العلمية والشخصية للطلبة.',
    'GraduationCap',
    'amber',
    'كيريتي أنفال',
    'https://instagram.com/3bee.cell',
    2
  ),
  (
    'communication-media',
    'Cellule communication et média',
    'التصميم، النشر، التصوير، التغطية والتواصل.',
    'إدارة الهوية البصرية للنادي، التصميم الغرافيكي، التصوير الفوتوغرافي والفيديو، التغطية الإعلامية والنشر عبر المنصات.',
    'Smartphone',
    'teal',
    'بن كالو إسماعيل',
    'https://instagram.com/3bee.cell',
    3
  ),
  (
    'evenementielle',
    'Cellule événementielle',
    'تنظيم المؤتمرات، المعارض، الزيارات والمبادرات.',
    'تخطيط وتنظيم المؤتمرات العلمية، المعارض، الزيارات الأكاديمية والمبادرات الطلابية الكبرى.',
    'Mic',
    'cyan',
    'ملاوي سلمة',
    'https://instagram.com/3bee.cell',
    4
  ),
  (
    'environnement-terrain',
    'Cellule environnement et terrain',
    'الخرجات العلمية، الدراسات الميدانية والمبادرات البيئية.',
    'تنظيم الخرجات العلمية الاستكشافية، إجراء الدراسات الميدانية الإيكولوجية وقيادة المبادرات البيئية.',
    'Leaf',
    'lime',
    'صالحي دعاء',
    'https://instagram.com/3bee.cell',
    5
  ),
  (
    'organisation',
    'Cellule organisation',
    'تنظيم وتنسيق الفعاليات والانضباط الميداني.',
    'الإشراف على التنظيم الميداني وتنسيق سير الفعاليات وضمان الانضباط والتنسيق اللوجستي.',
    'ClipboardList',
    'emerald',
    'بوخلخال معمر معاذ',
    'https://instagram.com/3bee.cell',
    6
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  short_description = EXCLUDED.short_description,
  mission = EXCLUDED.mission,
  icon = EXCLUDED.icon,
  accent_color = EXCLUDED.accent_color,
  lead_name = EXCLUDED.lead_name,
  display_order = EXCLUDED.display_order,
  whatsapp_link = COALESCE(NULLIF(public.cells.whatsapp_link, ''), EXCLUDED.whatsapp_link);

-- 5. Migration douce des anciens profils liés aux anciens slugs de démonstration
DO $$
DECLARE
  v_old_sci uuid;
  v_new_sci uuid;
  v_old_media uuid;
  v_new_media uuid;
  v_old_rel uuid;
  v_new_ev uuid;
BEGIN
  SELECT id INTO v_old_sci FROM public.cells WHERE slug = 'scientifique';
  SELECT id INTO v_new_sci FROM public.cells WHERE slug = 'scientifique-recherche';
  IF v_old_sci IS NOT NULL AND v_new_sci IS NOT NULL THEN
    UPDATE public.profiles SET cell_id = v_new_sci WHERE cell_id = v_old_sci;
    DELETE FROM public.cells WHERE id = v_old_sci;
  END IF;

  SELECT id INTO v_old_media FROM public.cells WHERE slug = 'media-design';
  SELECT id INTO v_new_media FROM public.cells WHERE slug = 'communication-media';
  IF v_old_media IS NOT NULL AND v_new_media IS NOT NULL THEN
    UPDATE public.profiles SET cell_id = v_new_media WHERE cell_id = v_old_media;
    DELETE FROM public.cells WHERE id = v_old_media;
  END IF;

  SELECT id INTO v_old_rel FROM public.cells WHERE slug = 'relations-exterieures';
  SELECT id INTO v_new_ev FROM public.cells WHERE slug = 'evenementielle';
  IF v_old_rel IS NOT NULL AND v_new_ev IS NOT NULL THEN
    UPDATE public.profiles SET cell_id = v_new_ev WHERE cell_id = v_old_rel;
    DELETE FROM public.cells WHERE id = v_old_rel;
  END IF;
END $$;
