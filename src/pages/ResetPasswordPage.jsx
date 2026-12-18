import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/Toast';
import { BioLogo } from '../components/BioLogo';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const {
    user,
    loading,
    isProcessingRecovery,
    canResetPassword,
    recoveryError,
    clearRecoveryState,
  } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isSuccess) return undefined;
    const timer = setTimeout(() => {
      navigate('/portal', { replace: true });
    }, 2200);
    return () => clearTimeout(timer);
  }, [isSuccess, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');

    if (newPassword.length < 6) {
      setErrorMsg(t.resetPassword.errorShort);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg(t.resetPassword.errorMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        const lower = (error.message || '').toLowerCase();
        if (
          lower.includes('different from the old password') ||
          lower.includes('same_password') ||
          error.code === 'same_password'
        ) {
          throw new Error(t.resetPassword.errorSamePassword);
        }
        throw new Error(t.resetPassword.errorGeneric);
      }

      clearRecoveryState();
      setIsSuccess(true);
      showToast({
        type: 'success',
        title: t.resetPassword.successTitle,
      });
    } catch (err) {
      setErrorMsg(err?.message || t.resetPassword.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestNewLink = () => {
    clearRecoveryState();
    navigate('/login', { state: { openReset: true }, replace: true });
  };

  // 1. Verifying recovery token
  if (loading || isProcessingRecovery) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 animate-fade-up">
          <div className="flex flex-col items-center">
            <BioLogo size="lg" showText={false} />
            <Loader2 className="mt-6 h-8 w-8 animate-spin text-emerald-600" />
            <p className="mt-4 text-sm font-semibold text-slate-700">
              {t.resetPassword.verifyingLink}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Password successfully updated
  if (isSuccess) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-xl shadow-slate-900/5 animate-fade-up">
          <div className="h-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />
          <div className="p-7 text-center sm:p-9">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
              {t.resetPassword.successTitle}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {t.resetPassword.successDesc}
            </p>

            <div className="mt-7 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('/portal', { replace: true })}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                {t.resetPassword.goPortalBtn}
              </button>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-slate-500 hover:text-emerald-700 transition-colors"
              >
                {t.resetPassword.goLoginBtn}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Expired or invalid recovery link
  if (recoveryError || !canResetPassword) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-xl shadow-slate-900/5 animate-fade-up">
          <div className="h-2 w-full bg-gradient-to-r from-amber-500 to-rose-500" />
          <div className="p-7 text-center sm:p-9">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {t.resetPassword.expiredTitle}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {t.resetPassword.expiredDesc}
            </p>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={handleRequestNewLink}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-emerald-600 transition-all"
              >
                <Mail className="h-4 w-4" />
                {t.resetPassword.requestNewLinkBtn}
              </button>

              <Link
                to="/login"
                onClick={() => clearRecoveryState()}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                {t.resetPassword.backLoginLink}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Valid password recovery form
  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9 animate-fade-up">
        <div className="flex flex-col items-center text-center">
          <BioLogo size="lg" showText={false} />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <KeyRound className="h-3.5 w-3.5" />
            {t.resetPassword.badge}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            {t.resetPassword.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.resetPassword.subtitle}</p>
          {user?.email && (
            <p className="mt-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {user.email}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="reset-new-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.resetPassword.newPassword}
            </label>
            <div className="relative mt-1.5">
              <input
                id="reset-new-password"
                type={showNewPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.resetPassword.newPasswordPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle new password"
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.resetPassword.confirmPassword}
            </label>
            <div className="relative mt-1.5">
              <input
                id="reset-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.resetPassword.confirmPasswordPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle confirm password"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.resetPassword.submittingBtn}
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                {t.resetPassword.submitBtn}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
