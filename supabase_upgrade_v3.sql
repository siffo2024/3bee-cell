-- ============================================================================
-- 3BEE CELL — Mise à niveau incrémentale v3 (Sans perte de données)
-- ============================================================================
-- Exécutez ce script dans : Supabase Dashboard -> SQL Editor -> New Query
-- 1. Ajoute `secondary_cell_id` (2e cellule optionnelle) et `club_role` (poste officiel)
-- 2. Protège `club_role` contre toute auto-modification par un non-admin
-- 3. Met à jour `handle_new_user()` pour enregistrer `secondary_cell_id` à l'inscription
-- 4. Met à jour `verify_member_card()`, `get_my_cell_whatsapp()` et `get_public_members()`
--    pour supporter 2 cellules et le poste officiel `club_role`
-- ============================================================================

-- 1. Colonnes `secondary_cell_id` et `club_role` sur public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS secondary_cell_id uuid REFERENCES public.cells(id) ON DELETE SET NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS club_role text;

CREATE INDEX IF NOT EXISTS idx_profiles_secondary_cell_id
  ON public.profiles(secondary_cell_id);

-- Empêcher de sélectionner deux fois la même cellule (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_distinct_cells_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_distinct_cells_check
      CHECK (secondary_cell_id IS NULL OR cell_id IS NULL OR secondary_cell_id <> cell_id);
  END IF;
END $$;

-- 2. Protéger `club_role` contre l'escalade par un membre non-admin
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'authenticated' AND NOT public.is_admin() THEN
    NEW.role := OLD.role;
    NEW.status := OLD.status;
    NEW.member_code := OLD.member_code;
    NEW.club_role := OLD.club_role;
    NEW.approved_at := OLD.approved_at;
    NEW.suspended_at := OLD.suspended_at;
    NEW.rejection_reason := OLD.rejection_reason;
  END IF;
  RETURN NEW;
END;
$$;

-- 3. Mettre à jour le trigger `handle_new_user()` pour enregistrer `secondary_cell_id`
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cell_id uuid;
  v_secondary_cell_id uuid;
  v_raw_cell text;
  v_raw_secondary text;
  v_full_name text;
BEGIN
  v_raw_cell := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'cell_id', '')), '');
  IF v_raw_cell IS NOT NULL AND v_raw_cell ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    SELECT id INTO v_cell_id FROM public.cells WHERE id = v_raw_cell::uuid;
  END IF;

  v_raw_secondary := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'secondary_cell_id', '')), '');
  IF v_raw_secondary IS NOT NULL AND v_raw_secondary ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    SELECT id INTO v_secondary_cell_id FROM public.cells WHERE id = v_raw_secondary::uuid;
  END IF;

  IF v_secondary_cell_id IS NOT NULL AND v_cell_id IS NOT NULL AND v_secondary_cell_id = v_cell_id THEN
    v_secondary_cell_id := NULL;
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
    secondary_cell_id,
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
    v_secondary_cell_id,
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')), ''),
    'member',
    'pending'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- 4. Mettre à jour `verify_member_card()` (inclut 2e cellule + `club_role`)
CREATE OR REPLACE FUNCTION public.verify_member_card(p_identifier text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_clean text := TRIM(COALESCE(p_identifier, ''));
  v_rec record;
BEGIN
  IF v_clean = '' THEN
    RETURN jsonb_build_object('found', false, 'is_valid', false, 'status', 'not_found');
  END IF;

  SELECT
    p.id,
    p.member_code,
    p.full_name,
    p.avatar_url,
    p.academic_year,
    p.specialty,
    p.status,
    p.role,
    p.club_role,
    COALESCE(p.approved_at, p.created_at) AS joined_at,
    c1.id AS cell_id,
    c1.name AS cell_name,
    c1.slug AS cell_slug,
    c1.accent_color AS cell_color,
    c2.id AS secondary_cell_id,
    c2.name AS secondary_cell_name,
    c2.slug AS secondary_cell_slug,
    c2.accent_color AS secondary_cell_color
  INTO v_rec
  FROM public.profiles p
  LEFT JOIN public.cells c1 ON c1.id = p.cell_id
  LEFT JOIN public.cells c2 ON c2.id = p.secondary_cell_id
  WHERE UPPER(p.member_code) = UPPER(v_clean)
     OR p.id::text = v_clean
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false, 'is_valid', false, 'status', 'not_found');
  END IF;

  IF v_rec.status <> 'approved' THEN
    RETURN jsonb_build_object(
      'found', true,
      'is_valid', false,
      'status', v_rec.status,
      'member_code', v_rec.member_code
    );
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'is_valid', true,
    'status', v_rec.status,
    'role', v_rec.role,
    'club_role', v_rec.club_role,
    'member_code', v_rec.member_code,
    'full_name', v_rec.full_name,
    'avatar_url', v_rec.avatar_url,
    'academic_year', v_rec.academic_year,
    'specialty', v_rec.specialty,
    'cell_id', v_rec.cell_id,
    'cell_name', v_rec.cell_name,
    'cell_slug', v_rec.cell_slug,
    'cell_color', v_rec.cell_color,
    'secondary_cell_id', v_rec.secondary_cell_id,
    'secondary_cell_name', v_rec.secondary_cell_name,
    'secondary_cell_slug', v_rec.secondary_cell_slug,
    'secondary_cell_color', v_rec.secondary_cell_color,
    'joined_at', v_rec.joined_at
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_member_card(text) TO anon, authenticated;

-- 5. Mettre à jour `get_my_cell_whatsapp()` pour renvoyer les liens des 2 cellules (primaire + secondaire)
CREATE OR REPLACE FUNCTION public.get_my_cell_whatsapp()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_profile record;
BEGIN
  SELECT
    p.status,
    p.role,
    p.cell_id,
    c1.name AS cell_name,
    c1.slug AS cell_slug,
    c1.whatsapp_link,
    p.secondary_cell_id,
    c2.name AS secondary_cell_name,
    c2.slug AS secondary_cell_slug,
    c2.whatsapp_link AS secondary_whatsapp_link
  INTO v_profile
  FROM public.profiles p
  LEFT JOIN public.cells c1 ON c1.id = p.cell_id
  LEFT JOIN public.cells c2 ON c2.id = p.secondary_cell_id
  WHERE p.id = auth.uid();

  IF NOT FOUND OR (v_profile.status <> 'approved' AND v_profile.role <> 'admin') THEN
    RAISE EXCEPTION 'Accès refusé : compte non approuvé.';
  END IF;

  RETURN jsonb_build_object(
    'cell_id', v_profile.cell_id,
    'cell_name', v_profile.cell_name,
    'cell_slug', v_profile.cell_slug,
    'whatsapp_link', v_profile.whatsapp_link,
    'secondary_cell_id', v_profile.secondary_cell_id,
    'secondary_cell_name', v_profile.secondary_cell_name,
    'secondary_cell_slug', v_profile.secondary_cell_slug,
    'secondary_whatsapp_link', v_profile.secondary_whatsapp_link
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_cell_whatsapp() TO authenticated;

-- 6. Mettre à jour l'annuaire public `get_public_members()` (inclut 2e cellule + `club_role`)
DROP FUNCTION IF EXISTS public.get_public_members();
CREATE FUNCTION public.get_public_members()
RETURNS TABLE (
  id uuid,
  member_code text,
  full_name text,
  academic_year text,
  specialty text,
  skills text,
  club_role text,
  avatar_url text,
  cell_id uuid,
  cell_name text,
  cell_slug text,
  cell_color text,
  secondary_cell_id uuid,
  secondary_cell_name text,
  secondary_cell_slug text,
  secondary_cell_color text,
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
    p.club_role,
    p.avatar_url,
    c1.id AS cell_id,
    c1.name AS cell_name,
    c1.slug AS cell_slug,
    c1.accent_color AS cell_color,
    c2.id AS secondary_cell_id,
    c2.name AS secondary_cell_name,
    c2.slug AS secondary_cell_slug,
    c2.accent_color AS secondary_cell_color,
    COALESCE(p.approved_at, p.created_at) AS joined_at
  FROM public.profiles p
  LEFT JOIN public.cells c1 ON c1.id = p.cell_id
  LEFT JOIN public.cells c2 ON c2.id = p.secondary_cell_id
  WHERE p.status = 'approved'
  ORDER BY p.full_name ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_members() TO anon, authenticated;
