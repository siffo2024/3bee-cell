import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  Clock,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function ProtectedRoute({
  children,
  requireApproved = false,
  requireAdmin = false,
}) {
  const { user, profile, loading, isAdmin, isApproved, refreshProfile, signOut } =
    useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-slate-600">{t.protected.checking}</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{t.protected.adminOnlyTitle}</h1>
          <p className="mt-2 text-sm text-slate-600">{t.protected.adminOnlyDesc}</p>
          <Link
            to="/portal"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            {t.protected.backPortal}
          </Link>
        </div>
      </div>
    );
  }

  if (requireApproved && !isApproved && !isAdmin) {
    const status = profile?.status || 'pending';

    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:py-20">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 animate-fade-up">
          <div
            className={`h-2 w-full ${
              status === 'pending'
                ? 'bg-gradient-to-r from-amber-500 to-emerald-500'
                : 'bg-gradient-to-r from-rose-500 to-rose-600'
            }`}
          />
          <div className="p-7 sm:p-9 text-center">
            <div
              className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${
                status === 'pending'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {status === 'pending' ? (
                <Clock className="h-8 w-8" />
              ) : status === 'suspended' ? (
                <ShieldAlert className="h-8 w-8" />
              ) : (
                <XCircle className="h-8 w-8" />
              )}
            </div>

            {status === 'pending' && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 border border-amber-200">
                  {t.protected.pendingBadge}
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                  {t.protected.pendingTitle}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  <strong>{profile?.full_name || user.email}</strong> — {t.protected.pendingBody}
                </p>
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-start text-xs text-slate-600 space-y-1.5">
                  <p className="font-semibold text-slate-800">{t.protected.unlockTitle}</p>
                  <p>• {t.protected.unlock1}</p>
                  <p>• {t.protected.unlock2}</p>
                  <p>• {t.protected.unlock3}</p>
                </div>
              </>
            )}

            {status === 'suspended' && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-700 border border-rose-200">
                  {t.protected.suspendedBadge}
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                  {t.protected.suspendedTitle}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {t.protected.suspendedBody}
                </p>
              </>
            )}

            {status === 'rejected' && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700 border border-slate-200">
                  {t.protected.rejectedBadge}
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                  {t.protected.rejectedTitle}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {t.protected.rejectedBody}
                  {profile?.rejection_reason
                    ? ` ${t.protected.reasonPrefix} ${profile.rejection_reason}`
                    : ''}
                </p>
              </>
            )}

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => refreshProfile()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                {t.protected.refreshBtn}
              </button>
              <button
                type="button"
                onClick={() => signOut()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                {t.protected.logoutBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
