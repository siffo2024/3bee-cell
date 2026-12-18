import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BioLogo } from '../components/BioLogo';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/Toast';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [mode, setMode] = useState(location.state?.openReset ? 'reset' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot-password inline mode state
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetSentEmail, setResetSentEmail] = useState('');

  useEffect(() => {
    if (location.state?.openReset) {
      setMode('reset');
      setResetSent(false);
      setResetError('');
    }
  }, [location.state?.openReset]);

  const redirectTo = location.state?.from || '/portal';

  const openResetMode = () => {
    setErrorMsg('');
    setResetError('');
    setResetSent(false);
    setMode('reset');
  };

  const backToLoginMode = () => {
    setResetError('');
    setResetSent(false);
    setMode('login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          throw new Error(t.login.invalidCreds);
        }
        if (error.message.toLowerCase().includes('email not confirmed')) {
          throw new Error(t.login.notConfirmed);
        }
        throw error;
      }

      showToast({
        type: 'success',
        title: t.login.toastTitle,
        description: t.login.toastDesc,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || t.login.genericError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetRequest = async (e) => {
    e.preventDefault();
    if (resetLoading) return;

    setResetError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setResetError(t.login.invalidEmail);
      return;
    }

    setResetLoading(true);
    try {
      // IMPORTANT: Never append #/reset-password here so Supabase tokens never conflict with HashRouter's #
      const resetRedirectUrl = window.location.origin + window.location.pathname;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: resetRedirectUrl,
      });

      if (error) {
        const lower = (error.message || '').toLowerCase();
        if (
          error.status === 429 ||
          lower.includes('rate limit') ||
          lower.includes('too many') ||
          lower.includes('security purposes') ||
          lower.includes('only request this after')
        ) {
          throw new Error(t.login.rateLimitError);
        }
        throw new Error(t.login.resetGenericError);
      }

      setResetSentEmail(cleanEmail);
      setResetSent(true);
      showToast({
        type: 'success',
        title: t.login.resetSentTitle,
      });
    } catch (err) {
      setResetError(err?.message || t.login.resetGenericError);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9 animate-fade-up">
        {mode === 'reset' ? (
          <div>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                <KeyRound className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                {t.login.resetTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">{t.login.resetSubtitle}</p>
            </div>

            {resetSent ? (
              <div className="mt-7 space-y-4 animate-fade-up">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="mt-3 text-base font-extrabold text-emerald-950">
                    {t.login.resetSentTitle}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-900">
                    {t.login.resetSentDesc}
                  </p>
                  <p className="mt-2 inline-block break-all rounded-lg bg-white px-3 py-1 font-mono text-xs font-bold text-slate-800 shadow-xs ring-1 ring-emerald-200">
                    {resetSentEmail}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-900">
                  <Inbox className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{t.login.checkSpamTip}</span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={backToLoginMode}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-emerald-600 transition-all"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                    {t.login.backToLogin}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setResetError('');
                    }}
                    className="w-full rounded-xl py-2 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    {t.login.resendBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetRequest} className="mt-7 space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t.login.email}
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                {resetError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 transition-all"
                >
                  {resetLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.login.sendingReset}
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" />
                      {t.login.sendResetBtn}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={backToLoginMode}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                  {t.login.backToLogin}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div>
            <div className="flex flex-col items-center text-center">
              <BioLogo size="lg" showText={false} />
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{t.login.title}</h1>
              <p className="mt-1 text-sm text-slate-500">{t.login.subtitle}</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  {t.login.email}
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  {t.login.password}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={openResetMode}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline transition-colors"
                  >
                    {t.login.forgotPassword}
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
                    {t.login.submitting}
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    {t.login.submit}
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              {t.login.noAccount}{' '}
              <Link to="/register" className="font-bold text-emerald-700 hover:underline">
                {t.login.registerLink}
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
