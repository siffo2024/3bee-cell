import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CELL_PUBLIC_COLUMNS, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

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

    async function init() {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          await fetchProfile(currentSession.user.id);
        }
      } catch (err) {
        console.error('[BioClub] Erreur initialisation session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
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

  const refreshProfile = useCallback(async () => {
    if (!user?.id) return null;
    return fetchProfile(user.id);
  }, [user?.id, fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const isAdmin = profile?.role === 'admin';
  const isApproved = profile?.status === 'approved';
  const isPending = profile?.status === 'pending';
  const isSuspended = profile?.status === 'suspended';
  const isRejected = profile?.status === 'rejected';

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
