import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Loader2,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BioLogo } from '../components/BioLogo';
import { CLUB_CONFIG } from '../config/clubConfig';
import { getLocalizedCellName } from '../data/clubStructure';
import { formatShortDate, getCellStyle, getInitials } from '../data/fallbackData';
import { useLanguage } from '../context/LanguageContext';

export function VerifyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [manualId, setManualId] = useState('');
  const [checkedAt, setCheckedAt] = useState(null);

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!id) {
        setLoading(false);
        setResult({ found: false, is_valid: false, status: 'not_found' });
        return;
      }

      setLoading(true);
      setErrorMsg('');

      try {
        const { data, error } = await supabase.rpc('verify_member_card', {
          p_identifier: decodeURIComponent(id),
        });

        if (!active) return;
        if (error) throw error;

        setResult(data || { found: false, is_valid: false, status: 'not_found' });
        setCheckedAt(new Date());
      } catch (err) {
        console.error('[3BEE CELL] QR verify error:', err);
        if (active) setErrorMsg(t.verify.errorDesc);
      } finally {
        if (active) setLoading(false);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [id, t.verify.errorDesc]);

  const handleManualSearch = (e) => {
    e.preventDefault();
    const cleaned = manualId.trim();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
    setManualId('');
  };

  const isValid = Boolean(result?.is_valid);
  const cellStyle = getCellStyle(result?.cell_color);
  const cellLabel = getLocalizedCellName(result?.cell_slug, result?.cell_name, lang);
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'en' ? 'en-GB' : 'fr-FR';

  return (
    <div className="min-h-[82vh] bg-slate-950 bio-dark-grid px-4 py-12">
      <div className="mx-auto max-w-lg space-y-6 animate-fade-up">
        <div className="flex flex-col items-center text-center">
          <BioLogo size="md" dark />
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-400">
            {t.verify.systemLabel}
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
              <p className="text-sm font-semibold text-slate-700">{t.verify.checking}</p>
              <p className="font-mono text-xs text-slate-400">{id}</p>
            </div>
          ) : errorMsg ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-lg font-extrabold text-slate-900">
                {t.verify.errorTitle}
              </h1>
              <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
            </div>
          ) : isValid ? (
            <>
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white">
                <div className="flex items-center justify-center gap-2.5">
                  <CheckCircle2 className="h-7 w-7 shrink-0" />
                  <h1 className="text-xl font-extrabold tracking-tight">
                    {t.verify.validTitle}
                  </h1>
                </div>
                <p className="mt-1 text-center text-xs font-medium text-emerald-100">
                  {t.verify.validSub} {CLUB_CONFIG.academicSeason}
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-col items-center text-center">
                  {result.avatar_url ? (
                    <img
                      src={result.avatar_url}
                      alt={result.full_name}
                      className="h-24 w-24 rounded-3xl object-cover ring-4 ring-amber-400/35 shadow-md"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-900 text-2xl font-extrabold text-amber-400 ring-4 ring-emerald-500/20">
                      {getInitials(result.full_name)}
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-1.5">
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      {result.full_name}
                    </h2>
                    <BadgeCheck className="h-6 w-6 text-emerald-500" />
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {[result.academic_year, result.specialty].filter(Boolean).join(' • ') ||
                      CLUB_CONFIG.name}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${cellStyle.badge}`}
                    >
                      {cellLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t.verify.activePill}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-400">
                      {t.verify.idLabel}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                      {result.member_code}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-400">
                      {t.verify.sinceLabel}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-slate-900">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      {formatShortDate(result.joined_at, lang)}
                    </p>
                  </div>
                </div>

                {checkedAt && (
                  <p className="mt-4 text-center text-[11px] text-slate-400">
                    {t.verify.verifiedAt}{' '}
                    {checkedAt.toLocaleString(locale, {
                      dateStyle: 'short',
                      timeStyle: 'medium',
                    })}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="bg-gradient-to-r from-rose-600 to-red-600 px-6 py-5 text-white">
                <div className="flex items-center justify-center gap-2.5">
                  <XCircle className="h-7 w-7 shrink-0" />
                  <h1 className="text-xl font-extrabold tracking-tight">
                    {t.verify.invalidTitle}
                  </h1>
                </div>
                <p className="mt-1 text-center text-xs font-medium text-rose-100">
                  {t.verify.invalidSub}
                </p>
              </div>

              <div className="p-6 sm:p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <ShieldAlert className="h-9 w-9" />
                </div>
                <p className="mt-4 font-mono text-xs font-bold text-slate-500">
                  {t.verify.checkedId} {id || '—'}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {t.verify.reasons[result?.status] || t.verify.reasons.not_found}
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
                >
                  {t.verify.backHome}
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Manual ID lookup box */}
        <form
          onSubmit={handleManualSearch}
          className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md"
        >
          <label
            htmlFor="manual-verify-input"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-300"
          >
            <QrCode className="h-4 w-4 text-amber-400" />
            {t.verify.manualLabel}
          </label>
          <div className="mt-2.5 flex gap-2">
            <input
              id="manual-verify-input"
              type="text"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              placeholder="BIO-2026-0001"
              className="flex-1 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 py-2 font-mono text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              {t.verify.manualBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
