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

/**
 * Capture Supabase auth redirect parameters BEFORE createClient() or HashRouter
 * mutates window.location.hash (e.g. #access_token=...&type=recovery or #error=...&error_code=otp_expired).
 * Regular HashRouter routes always start with '#/' and are ignored here.
 */
function captureInitialAuthUrlState() {
  if (typeof window === 'undefined') {
    return {
      isRecoveryRedirect: false,
      authError: null,
      authErrorCode: null,
    };
  }

  const rawHash = window.location.hash || '';
  const hashBody = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const hashParams =
    hashBody && !hashBody.startsWith('/') ? new URLSearchParams(hashBody) : null;
  const queryParams = new URLSearchParams(window.location.search || '');

  const type = hashParams?.get('type') || queryParams.get('type');
  const error = hashParams?.get('error') || queryParams.get('error');
  const errorCode = hashParams?.get('error_code') || queryParams.get('error_code');
  const errorDescription =
    hashParams?.get('error_description') || queryParams.get('error_description');

  const isRecoveryRedirect = type === 'recovery';
  const authError =
    error || errorCode || errorDescription
      ? errorDescription || errorCode || error
      : null;

  return {
    isRecoveryRedirect,
    authError,
    authErrorCode: errorCode || error || null,
  };
}

export const INITIAL_AUTH_URL_STATE = captureInitialAuthUrlState();

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true, // Safely parses #access_token=...&type=recovery without affecting #/ HashRouter paths
    storageKey: 'bioclub-auth-session',
  },
});

// Capture PASSWORD_RECOVERY if Supabase emits it before AuthProvider mounts
let earlyPasswordRecoveryDetected = false;
supabase.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') {
    earlyPasswordRecoveryDetected = true;
  }
});

export function consumeEarlyPasswordRecovery() {
  const detected = earlyPasswordRecoveryDetected;
  earlyPasswordRecoveryDetected = false;
  return detected;
}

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
