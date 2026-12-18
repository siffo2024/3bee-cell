import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CELL_PUBLIC_COLUMNS,
  INITIAL_AUTH_URL_STATE,
  consumeEarlyPasswordRecovery,
  supabase,
} from '../lib/supabase';

const AuthContext = createContext(null);
const RECOVERY_SESSION_KEY = '3bee-password-recovery-active';

function readRecoverySessionFlag() {
  try {
    return typeof window !== 'undefined' &&
      window.sessionStorage.getItem(RECOVERY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeRecoverySessionFlag(active) {
  try {
    if (typeof window === 'undefined') return;
    if (active) {
      window.sessionStorage.setItem(RECOVERY_SESSION_KEY, '1');
    } else {
      window.sessionStorage.removeItem(RECOVERY_SESSION_KEY);
    }
  } catch {
    // Ignore storage restriction errors (e.g. private browsing)
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [hasStoredRecoveryFlag, setHasStoredRecoveryFlag] = useState(readRecoverySessionFlag);
  const [recoveryError, setRecoveryError] = useState(
    INITIAL_AUTH_URL_STATE.authError || null
  );

  const fetchProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      return null;
    }

    // Disambiguate primary and optional secondary cell foreign keys (v3 schema)
    let { data, error } = await supabase
      .from('profiles')
      .select(
        `*, cell:cells!profiles_cell_id_fkey(${CELL_PUBLIC_COLUMNS}), secondary_cell:cells!profiles_secondary_cell_id_fkey(${CELL_PUBLIC_COLUMNS})`
      )
      .eq('id', userId)
      .maybeSingle();

    // Graceful fallback if supabase_upgrade_v3.sql hasn't been applied yet
    if (error && (error.message?.includes('secondary_cell') || error.code === 'PGRST200')) {
      const fallbackRes = await supabase
        .from('profiles')
        .select(`*, cell:cells!profiles_cell_id_fkey(${CELL_PUBLIC_COLUMNS})`)
        .eq('id', userId)
        .maybeSingle();
      data = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error) {
      console.error('[3BEE CELL] Erreur chargement profil:', error.message);
      setProfile(null);
      return null;
    }

    setProfile(data || null);
    return data || null;
  }, []);

  useEffect(() => {
    let mounted = true;
    let sawRecoveryEvent = consumeEarlyPasswordRecovery();

    if (sawRecoveryEvent) {
      setIsPasswordRecovery(true);
      setHasStoredRecoveryFlag(true);
      writeRecoverySessionFlag(true);
      setRecoveryError(null);
    }

    async function init() {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (INITIAL_AUTH_URL_STATE.isRecoveryRedirect) {
          if (currentSession) {
            sawRecoveryEvent = true;
            setIsPasswordRecovery(true);
            setHasStoredRecoveryFlag(true);
            writeRecoverySessionFlag(true);
            setRecoveryError(null);
          } else if (!sawRecoveryEvent && !INITIAL_AUTH_URL_STATE.authError) {
            setRecoveryError('otp_expired');
          }
        }

        if (currentSession?.user) {
          await fetchProfile(currentSession.user.id);
        } else {
          writeRecoverySessionFlag(false);
          setHasStoredRecoveryFlag(false);
        }
      } catch (err) {
        console.error('[3BEE CELL] Erreur initialisation session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        sawRecoveryEvent = true;
        setIsPasswordRecovery(true);
        setHasStoredRecoveryFlag(true);
        writeRecoverySessionFlag(true);
        setRecoveryError(null);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
        setHasStoredRecoveryFlag(false);
        writeRecoverySessionFlag(false);
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        await fetchProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const clearRecoveryState = useCallback(() => {
    setIsPasswordRecovery(false);
    setHasStoredRecoveryFlag(false);
    setRecoveryError(null);
    writeRecoverySessionFlag(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) return null;
    return fetchProfile(user.id);
  }, [user?.id, fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    clearRecoveryState();
  }, [clearRecoveryState]);

  const isAdmin = profile?.role === 'admin';
  const isApproved = profile?.status === 'approved';
  const isPending = profile?.status === 'pending';
  const isSuspended = profile?.status === 'suspended';
  const isRejected = profile?.status === 'rejected';
  const isProcessingRecovery = loading && INITIAL_AUTH_URL_STATE.isRecoveryRedirect;
  const canResetPassword = Boolean(
    session && !recoveryError && (isPasswordRecovery || hasStoredRecoveryFlag)
  );

  const value = {
    session,
    user,
    profile,
    loading,
    isAdmin,
    isApproved,
    isPending,
    isSuspended,
    isRejected,
    isPasswordRecovery,
    isProcessingRecovery,
    canResetPassword,
    recoveryError,
    clearRecoveryState,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return ctx;
}
