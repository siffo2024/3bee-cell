import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://ltrvofihdsgqdylkdwwy.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_neNSIAjgc5_a1S-oG4lqVw_VDyi815F';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '[BioClub] Variables VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY manquantes dans .env.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // HashRouter compatibility for GitHub Pages
    storageKey: 'bioclub-auth-session',
  },
});

export const CELL_PUBLIC_COLUMNS =
  'id, slug, name, short_description, mission, icon, accent_color, lead_name, display_order, created_at';

/**
 * Uploads a member avatar image to the public `avatars` bucket and returns its public URL.
 */
export async function uploadMemberAvatar(file, folder = 'registrations') {
  if (!file) return null;

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('La photo ne doit pas dépasser 5 Mo.');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Format non supporté. Utilisez JPG, PNG, WebP ou GIF.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const filePath = `${folder}/${uniqueId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(
      `Échec de l'envoi de la photo : ${uploadError.message}`
    );
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return data?.publicUrl || null;
}

/**
 * Helper to detect if the Supabase tables haven't been created yet.
 */
export function isMissingSchemaError(error) {
  if (!error) return false;
  const code = error.code || '';
  const message = (error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    code === '42883' ||
    code === 'PGRST202' ||
    message.includes('does not exist') ||
    message.includes('could not find the table') ||
    message.includes('could not find the function')
  );
}
