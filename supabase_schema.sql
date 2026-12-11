-- ============================================================================
-- BioClub — Schéma Complet PostgreSQL + RLS + RPC + Storage pour Supabase
-- ============================================================================
-- Exécutez ce script en entier dans : Supabase Dashboard -> SQL Editor -> New Query
-- Il est idempotent (peut être relancé sans casser une base existante).
-- ============================================================================

-- 0. Extensions nécessaires
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Séquence pour générer des identifiants membres lisibles (ex: BIO-2026-0001)
CREATE SEQUENCE IF NOT EXISTS public.member_code_seq START 1 INCREMENT 1;

CREATE OR REPLACE FUNCTION public.generate_member_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seq_val bigint;
BEGIN
  seq_val := nextval('public.member_code_seq');
  RETURN 'BIO-' || EXTRACT(YEAR FROM now())::text || '-' || LPAD(seq_val::text, 4, '0');
END;
$$;

-- ============================================================================
-- 2. TABLES PRINCIPALES
-- ============================================================================

-- 2.1 Table des Cellules du club
CREATE TABLE IF NOT EXISTS public.cells (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  short_description text NOT NULL,
  mission text NOT NULL,
  icon text NOT NULL DEFAULT 'Microscope',
  accent_color text NOT NULL DEFAULT 'emerald',
  lead_name text,
  whatsapp_link text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2.2 Table des Profils Membres (liée à auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  member_code text UNIQUE NOT NULL DEFAULT public.generate_member_code(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  academic_year text,
  specialty text,
  cell_id uuid REFERENCES public.cells(id) ON DELETE SET NULL,
  avatar_url text,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  rejection_reason text,
  approved_at timestamptz,
  suspended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_cell_id ON public.profiles(cell_id);
CREATE INDEX IF NOT EXISTS idx_profiles_member_code ON public.profiles(UPPER(member_code));

-- 2.3 Table des Événements & Expositions
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  event_type text NOT NULL DEFAULT 'workshop'
    CHECK (event_type IN ('workshop', 'conference', 'exhibition', 'field_trip', 'internal')),
  event_date timestamptz NOT NULL,
  end_date timestamptz,
  location text NOT NULL,
  cover_image_url text,
  is_public boolean NOT NULL DEFAULT true,
  is_internal_registration_open boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);

-- 2.4 Table des Rôles / Tâches disponibles par Événement
CREATE TABLE IF NOT EXISTS public.event_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  slots_total integer NOT NULL DEFAULT 3 CHECK (slots_total > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_event_roles_event_id ON public.event_roles(event_id);

-- 2.5 Table des Participations & Présences aux Événements
CREATE TABLE IF NOT EXISTS public.event_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.event_roles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attendance_status text NOT NULL DEFAULT 'registered'
    CHECK (attendance_status IN ('registered', 'present', 'absent', 'no_show')),
  committed_at timestamptz NOT NULL DEFAULT now(),
  marked_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  marked_at timestamptz,
  notes text,
  UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_participations_event_id ON public.event_participations(event_id);
CREATE INDEX IF NOT EXISTS idx_participations_role_id ON public.event_participations(role_id);
CREATE INDEX IF NOT EXISTS idx_participations_user_id ON public.event_participations(user_id);

-- ============================================================================
-- 3. FONCTIONS HELPER (SECURITY DEFINER pour éviter toute récursion RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_approved_member()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND status = 'approved'
  );
$$;

-- ============================================================================
-- 4. TRIGGERS (Création automatique du profil + Protection anti-escalade)
-- ============================================================================

-- 4.1 Mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 4.2 Empêcher un membre non-admin de modifier son propre rôle, statut ou matricule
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
    NEW.approved_at := OLD.approved_at;
    NEW.suspended_at := OLD.suspended_at;
    NEW.rejection_reason := OLD.rejection_reason;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_sensitive_fields();

-- 4.3 Créer automatiquement la ligne profiles lors de l'inscription Auth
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
    v_full_name := SPLIT_PART(COALESCE(NEW.email, 'Membre BioClub'), '@', 1);
  END IF;

  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    academic_year,
    specialty,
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
    v_cell_id,
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')), ''),
    'member',
    'pending'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) & CONFIDENTIALITÉ PAR COLONNE
-- ============================================================================

ALTER TABLE public.cells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_participations ENABLE ROW LEVEL SECURITY;

-- 5.1 Policies & Privilèges sur `cells`
-- Confidentialité stricte : `whatsapp_link` n'est JAMAIS lisible en accès direct par anon/authenticated.
-- Il est débloqué uniquement via la fonction RPC `get_my_cell_whatsapp()` pour les membres approuvés.
REVOKE SELECT ON public.cells FROM anon, authenticated;
GRANT SELECT (
  id,
  slug,
  name,
  short_description,
  mission,
  icon,
  accent_color,
  lead_name,
  display_order,
  created_at
) ON public.cells TO anon, authenticated;

DROP POLICY IF EXISTS "cells_public_select" ON public.cells;
CREATE POLICY "cells_public_select"
  ON public.cells FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "cells_admin_all" ON public.cells;
CREATE POLICY "cells_admin_all"
  ON public.cells FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5.2 Policies sur `profiles`
-- Les emails et téléphones restent strictement privés (visibles uniquement par le membre lui-même ou l'admin).
-- L'annuaire public utilise la fonction RPC `get_public_members()`.
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_own_pending" ON public.profiles;
CREATE POLICY "profiles_insert_own_pending"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'member' AND status = 'pending');

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_delete_admin_only" ON public.profiles;
CREATE POLICY "profiles_delete_admin_only"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5.3 Policies sur `events`
DROP POLICY IF EXISTS "events_select_public_or_approved" ON public.events;
CREATE POLICY "events_select_public_or_approved"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (
    is_public = true
    OR public.is_approved_member()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "events_admin_insert" ON public.events;
CREATE POLICY "events_admin_insert"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "events_admin_update" ON public.events;
CREATE POLICY "events_admin_update"
  ON public.events FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "events_admin_delete" ON public.events;
CREATE POLICY "events_admin_delete"
  ON public.events FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5.4 Policies sur `event_roles`
DROP POLICY IF EXISTS "event_roles_select" ON public.event_roles;
CREATE POLICY "event_roles_select"
  ON public.event_roles FOR SELECT
  TO anon, authenticated
  USING (
    public.is_approved_member()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_roles.event_id AND e.is_public = true
    )
  );

DROP POLICY IF EXISTS "event_roles_admin_all" ON public.event_roles;
CREATE POLICY "event_roles_admin_all"
  ON public.event_roles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5.5 Policies sur `event_participations`
DROP POLICY IF EXISTS "participations_select_own_or_admin" ON public.event_participations;
CREATE POLICY "participations_select_own_or_admin"
  ON public.event_participations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "participations_insert_approved_own" ON public.event_participations;
CREATE POLICY "participations_insert_approved_own"
  ON public.event_participations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_approved_member()
    AND attendance_status = 'registered'
  );

DROP POLICY IF EXISTS "participations_update_admin_only" ON public.event_participations;
CREATE POLICY "participations_update_admin_only"
  ON public.event_participations FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "participations_delete_own_registered_or_admin" ON public.event_participations;
CREATE POLICY "participations_delete_own_registered_or_admin"
  ON public.event_participations FOR DELETE
  TO authenticated
  USING (
    public.is_admin()
    OR (auth.uid() = user_id AND attendance_status = 'registered')
  );

-- ============================================================================
-- 6. FONCTIONS RPC SÉCURISÉES (Annuaire, QR Vérification, WhatsApp, Rôles)
-- ============================================================================

-- 6.1 Annuaire public des membres approuvés (sans exposer email ni téléphone)
CREATE OR REPLACE FUNCTION public.get_public_members()
RETURNS TABLE (
  id uuid,
  member_code text,
  full_name text,
  academic_year text,
  specialty text,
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

-- 6.2 Statistiques publiques pour la page d'accueil
CREATE OR REPLACE FUNCTION public.get_club_stats()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'approved_members', (SELECT COUNT(*) FROM public.profiles WHERE status = 'approved'),
    'total_cells', (SELECT COUNT(*) FROM public.cells),
    'upcoming_events', (SELECT COUNT(*) FROM public.events WHERE is_public = true AND event_date >= now() - interval '1 day'),
    'total_events', (SELECT COUNT(*) FROM public.events WHERE is_public = true)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_club_stats() TO anon, authenticated;

-- 6.3 Vérification publique de la Carte Membre via QR Code (/#/verify/:id)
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
    COALESCE(p.approved_at, p.created_at) AS joined_at,
    c.name AS cell_name,
    c.slug AS cell_slug,
    c.accent_color AS cell_color
  INTO v_rec
  FROM public.profiles p
  LEFT JOIN public.cells c ON c.id = p.cell_id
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
    'member_code', v_rec.member_code,
    'full_name', v_rec.full_name,
    'avatar_url', v_rec.avatar_url,
    'academic_year', v_rec.academic_year,
    'specialty', v_rec.specialty,
    'cell_name', v_rec.cell_name,
    'cell_slug', v_rec.cell_slug,
    'cell_color', v_rec.cell_color,
    'joined_at', v_rec.joined_at
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_member_card(text) TO anon, authenticated;

-- 6.4 Lien WhatsApp privé de la cellule (strictement réservé aux membres approuvés)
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
  SELECT p.status, p.role, p.cell_id, c.name AS cell_name, c.whatsapp_link
  INTO v_profile
  FROM public.profiles p
  LEFT JOIN public.cells c ON c.id = p.cell_id
  WHERE p.id = auth.uid();

  IF NOT FOUND OR (v_profile.status <> 'approved' AND v_profile.role <> 'admin') THEN
    RAISE EXCEPTION 'Accès refusé : compte non approuvé.';
  END IF;

  RETURN jsonb_build_object(
    'cell_id', v_profile.cell_id,
    'cell_name', v_profile.cell_name,
    'whatsapp_link', v_profile.whatsapp_link
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_cell_whatsapp() TO authenticated;

-- 6.5 Gestion Admin des liens WhatsApp des cellules
CREATE OR REPLACE FUNCTION public.get_admin_cells()
RETURNS TABLE (
  id uuid,
  slug text,
  name text,
  short_description text,
  lead_name text,
  whatsapp_link text,
  display_order integer
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Accès réservé au Président / Admin.';
  END IF;

  RETURN QUERY
  SELECT c.id, c.slug, c.name, c.short_description, c.lead_name, c.whatsapp_link, c.display_order
  FROM public.cells c
  ORDER BY c.display_order ASC, c.name ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_admin_cells() TO authenticated;

CREATE OR REPLACE FUNCTION public.update_cell_whatsapp(p_cell_id uuid, p_whatsapp_link text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Accès réservé au Président / Admin.';
  END IF;

  UPDATE public.cells
  SET whatsapp_link = NULLIF(TRIM(COALESCE(p_whatsapp_link, '')), '')
  WHERE id = p_cell_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_cell_whatsapp(uuid, text) TO authenticated;

-- 6.6 Compteur de places prises par rôle (pour l'Espace Membres)
CREATE OR REPLACE FUNCTION public.get_event_role_stats()
RETURNS TABLE (
  role_id uuid,
  filled_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT (public.is_approved_member() OR public.is_admin()) THEN
    RAISE EXCEPTION 'Accès réservé aux membres approuvés.';
  END IF;

  RETURN QUERY
  SELECT ep.role_id, COUNT(*)::bigint AS filled_count
  FROM public.event_participations ep
  GROUP BY ep.role_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_event_role_stats() TO authenticated;

-- 6.7 Inscription atomique à un rôle d'événement (empêche le surbooking)
CREATE OR REPLACE FUNCTION public.claim_event_role(p_event_id uuid, p_role_id uuid)
RETURNS public.event_participations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role record;
  v_event record;
  v_filled bigint;
  v_result public.event_participations;
BEGIN
  IF NOT public.is_approved_member() THEN
    RAISE EXCEPTION 'Seuls les membres approuvés peuvent confirmer leur participation.';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Événement introuvable.';
  END IF;

  IF NOT v_event.is_internal_registration_open THEN
    RAISE EXCEPTION 'Les inscriptions internes sont closes pour cet événement.';
  END IF;

  SELECT * INTO v_role
  FROM public.event_roles
  WHERE id = p_role_id AND event_id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rôle introuvable pour cet événement.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.event_participations
    WHERE event_id = p_event_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Vous êtes déjà inscrit(e) à un rôle pour cet événement.';
  END IF;

  SELECT COUNT(*) INTO v_filled
  FROM public.event_participations
  WHERE role_id = p_role_id;

  IF v_filled >= v_role.slots_total THEN
    RAISE EXCEPTION 'Toutes les places pour ce rôle sont déjà occupées.';
  END IF;

  INSERT INTO public.event_participations (event_id, role_id, user_id, attendance_status)
  VALUES (p_event_id, p_role_id, auth.uid(), 'registered')
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_event_role(uuid, uuid) TO authenticated;

-- ============================================================================
-- 7. STORAGE BUCKET PUBLIC : `avatars`
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_public_read"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_registration_upload" ON storage.objects;
CREATE POLICY "avatars_registration_upload"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = 'registrations'
  );

DROP POLICY IF EXISTS "avatars_member_own_upload" ON storage.objects;
CREATE POLICY "avatars_member_own_upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "avatars_member_own_update" ON storage.objects;
CREATE POLICY "avatars_member_own_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "avatars_member_own_delete" ON storage.objects;
CREATE POLICY "avatars_member_own_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

-- ============================================================================
-- 8. DONNÉES INITIALES (CELLULES + ÉVÉNEMENTS DE DÉMONSTRATION)
-- ============================================================================

INSERT INTO public.cells (slug, name, short_description, mission, icon, accent_color, lead_name, whatsapp_link, display_order)
VALUES
  (
    'scientifique',
    'Cellule Scientifique',
    'Ateliers pratiques en laboratoire, vulgarisation, clubs de lecture d''articles et conférences.',
    'Concevoir les protocoles d''ateliers (microscopie, PCR, microbiologie), préparer les contenus scientifiques des expositions et encadrer les conférences avec les professeurs chercheurs.',
    'Microscope',
    'emerald',
    'Responsable Scientifique',
    'https://chat.whatsapp.com/RemplacerParLienCelluleScientifique',
    1
  ),
  (
    'media-design',
    'Média & Design',
    'Identité visuelle, création d''affiches, reels Instagram, photographie et captation vidéo.',
    'Mettre en valeur la vie du club sur Instagram et YouTube, concevoir les supports pédagogiques, photographier nos ateliers et produire des capsules de vulgarisation biologique.',
    'Camera',
    'teal',
    'Responsable Média & Design',
    'https://chat.whatsapp.com/RemplacerParLienCelluleMedia',
    2
  ),
  (
    'organisation',
    'Organisation & Logistique',
    'Planification des salles, matériel de terrain, accueil des participants et coordination le jour J.',
    'Assurer le bon déroulement logistique de chaque exposition, conférence et sortie écologique : réservations d''amphithéâtres, gestion des stands, accueil et sécurité.',
    'ClipboardList',
    'cyan',
    'Responsable Logistique',
    'https://chat.whatsapp.com/RemplacerParLienCelluleOrganisation',
    3
  ),
  (
    'relations-exterieures',
    'Relations Extérieures',
    'Partenariats laboratoires, sponsoring, relations avec l''administration et clubs invités.',
    'Développer le réseau du BioClub auprès des laboratoires d''analyses, associations environnementales, entreprises pharmaceutiques et autres clubs universitaires.',
    'Handshake',
    'lime',
    'Responsable Partenariats',
    'https://chat.whatsapp.com/RemplacerParLienCelluleSponsoring',
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- Événements de démonstration (insérés uniquement si la table events est vide)
DO $$
DECLARE
  v_ev1 uuid;
  v_ev2 uuid;
  v_ev3 uuid;
  v_ev4 uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.events) THEN
    INSERT INTO public.events (title, description, event_type, event_date, end_date, location, is_public, is_internal_registration_open)
    VALUES (
      'Atelier Pratique : Extraction d''ADN & Initiation PCR',
      'Séance pratique encadrée au laboratoire pédagogique : extraction d''ADN génomique végétal, initiation aux micropipettes et démonstration de migration électrophorétique sur gel d''agarose.',
      'workshop',
      now() + interval '7 days',
      now() + interval '7 days' + interval '3 hours',
      'Laboratoire Pédagogique B2 — Faculté des Sciences',
      true,
      true
    ) RETURNING id INTO v_ev1;

    INSERT INTO public.event_roles (event_id, title, description, slots_total) VALUES
      (v_ev1, 'Préparation des paillasses & réactifs', 'Installer le matériel 45 min avant le début et vérifier les consommables.', 4),
      (v_ev1, 'Accueil & pointage QR des participants', 'Scanner les cartes membres à l''entrée et orienter les étudiants.', 2),
      (v_ev1, 'Couverture Photo & Story Instagram', 'Capturer les manipulations et préparer un récapitulatif visuel.', 2);

    INSERT INTO public.events (title, description, event_type, event_date, end_date, location, is_public, is_internal_registration_open)
    VALUES (
      'Conférence : Microbiome Humain & Médecine de Demain',
      'Table ronde et conférence animée par des enseignants-chercheurs en microbiologie clinique sur le rôle du microbiote intestinal dans l''immunité et les nouvelles pistes thérapeutiques.',
      'conference',
      now() + interval '14 days',
      now() + interval '14 days' + interval '2 hours 30 minutes',
      'Amphithéâtre Ibn Sina — Campus Sciences',
      true,
      true
    ) RETURNING id INTO v_ev2;

    INSERT INTO public.event_roles (event_id, title, description, slots_total) VALUES
      (v_ev2, 'Modération & accueil des intervenants', 'Accueillir les professeurs invités et gérer le temps de questions/réponses.', 2),
      (v_ev2, 'Régie technique & sonorisation', 'Tester les micros, projecteur et slides 30 min avant la séance.', 2),
      (v_ev2, 'Organisation salle & gestion du flux', 'Accueillir le public et distribuer les attestations.', 4);

    INSERT INTO public.events (title, description, event_type, event_date, end_date, location, is_public, is_internal_registration_open)
    VALUES (
      'Exposition Scientifique : Biodiversité & Herbiers du Campus',
      'Journée portes ouvertes dans le hall central avec stands de microscopie optique, présentation de l''herbier du club, quiz interactifs et sensibilisation aux écosystèmes locaux.',
      'exhibition',
      now() + interval '24 days',
      now() + interval '24 days' + interval '6 hours',
      'Hall Central — Pavillon Sciences de la Vie',
      true,
      true
    ) RETURNING id INTO v_ev3;

    INSERT INTO public.event_roles (event_id, title, description, slots_total) VALUES
      (v_ev3, 'Animateur Stand Microscopie', 'Expliquer les lames préparées aux visiteurs et étudiants de L1.', 4),
      (v_ev3, 'Animateur Stand Herbier & Botanique', 'Présenter les espèces locales collectées par la cellule scientifique.', 3),
      (v_ev3, 'Logistique & montage des stands', 'Installation des tables, kakémonos et rangement en fin de journée.', 5),
      (v_ev3, 'Photographe & Interviews', 'Filmer de courtes interviews d''étudiants pour les réseaux du club.', 2);

    INSERT INTO public.events (title, description, event_type, event_date, end_date, location, is_public, is_internal_registration_open)
    VALUES (
      'Sortie Écologique : Inventaire Faune & Flore en Zone Humide',
      'Expédition de terrain d''une journée pour initier les membres à l''échantillonnage botanique, l''observation ornithologique et l''analyse physico-chimique de l''eau.',
      'field_trip',
      now() + interval '35 days',
      now() + interval '35 days' + interval '8 hours',
      'Départ devant le Portail Principal — Bus Universitaire',
      true,
      true
    ) RETURNING id INTO v_ev4;

    INSERT INTO public.event_roles (event_id, title, description, slots_total) VALUES
      (v_ev4, 'Chef d''équipe prélèvements botaniques', 'Encadrer un groupe de 6 étudiants et veiller au respect du site.', 3),
      (v_ev4, 'Responsable trousse & logistique transport', 'Gérer la liste des présents dans le bus et le matériel de terrain.', 2);
  END IF;
END $$;

-- ============================================================================
-- 9. PROMOUVOIR LE PREMIER PRÉSIDENT (ADMIN)
-- ============================================================================
-- Après avoir créé votre compte sur /#/register, exécutez cette commande
-- en remplaçant par votre adresse e-mail :
--
-- UPDATE public.profiles
-- SET role = 'admin', status = 'approved', approved_at = now()
-- WHERE email = 'president@bioclub-univ.org';
-- ============================================================================
