import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Code2,
  Loader2,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BioLogo } from '../components/BioLogo';
import { CLUB_CONFIG } from '../config/clubConfig';
import { getLocalizedCellName, resolveOfficialClubRole } from '../data/clubStructure';
import { formatShortDate, getCellStyle, getInitials } from '../data/fallbackData';
import { getVipTechProfile } from '../utils/vipTechCard';
import { getMishkatLeaderProfile } from '../utils/mishkatCard';
import {
  KhatamStar,
  MihrabArchDivider,
  ZelligeBackdrop,
  ZelligeCornerOrnaments,
} from '../components/ZelligePattern';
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
  const hasSecondaryCell = Boolean(result?.secondary_cell_id || result?.secondary_cell_name);
  const secondaryStyle = getCellStyle(result?.secondary_cell_color);
  const secondaryCellLabel = hasSecondaryCell
    ? getLocalizedCellName(result?.secondary_cell_slug, result?.secondary_cell_name, lang)
    : null;

  const clubRoleInfo = isValid ? resolveOfficialClubRole(result, lang) : null;
  const vipTech = isValid ? getVipTechProfile(result?.full_name, lang) : null;
  const mishkatHonor = isValid ? getMishkatLeaderProfile(result?.full_name, lang) : null;
  const VipIcon = vipTech?.icon === 'Terminal' ? Terminal : Code2;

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

        <div
          className={`overflow-hidden shadow-2xl ${
            vipTech
              ? 'vip-gold-shimmer relative rounded-3xl border border-amber-400/60 bg-[#05080a] bg-gradient-to-br from-[#05080a] via-[#0b1316] to-[#070b0d] text-white shadow-[0_24px_60px_-14px_rgba(234,179,8,0.28)]'
              : mishkatHonor
              ? 'relative rounded-[2rem] border-2 border-amber-400/60 bg-[#041b16] bg-gradient-to-br from-[#041b16] via-[#083127] to-[#031410] text-white shadow-[0_0_50px_rgba(234,179,8,0.18)]'
              : 'rounded-3xl border border-white/10 bg-white'
          }`}
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center bg-white">
              <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
              <p className="text-sm font-semibold text-slate-700">{t.verify.checking}</p>
              <p className="font-mono text-xs text-slate-400">{id}</p>
            </div>
          ) : errorMsg ? (
            <div className="p-8 text-center bg-white">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-lg font-extrabold text-slate-900">
                {t.verify.errorTitle}
              </h1>
              <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
            </div>
          ) : isValid && vipTech ? (
            /* EXCLUSIVE OBSIDIAN & BRUSHED HONEY-GOLD VIP TECH VERIFICATION VIEW */
            <>
              <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-500" />
              <div className="relative border-b border-amber-400/30 bg-gradient-to-r from-amber-500/20 via-yellow-400/10 to-emerald-500/15 px-6 py-5 text-white">
                <div className="flex items-center justify-center gap-2.5">
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-amber-400" />
                  <h1 className="text-xl font-black tracking-tight text-white">
                    {t.verify.validTitle}
                  </h1>
                </div>
                <p className="mt-1 text-center font-mono text-[11px] font-bold tracking-[0.18em] text-amber-300">
                  {vipTech.editionLabel} • {CLUB_CONFIG.academicSeason}
                </p>
              </div>

              <div className="relative p-6 sm:p-8">
                <div className="flex flex-col items-center text-center">
                  {result.avatar_url ? (
                    <img
                      src={result.avatar_url}
                      alt={result.full_name}
                      className="h-24 w-24 rounded-3xl object-cover ring-4 ring-amber-400/65 shadow-lg shadow-amber-500/20"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500/25 to-slate-900 text-2xl font-black text-amber-300 ring-4 ring-amber-400/55">
                      {getInitials(result.full_name)}
                    </div>
                  )}

                  <div className="mt-4">
                    <span className="inline-flex items-center gap-2 rounded-xl border border-amber-400/55 bg-gradient-to-r from-amber-500/20 via-yellow-400/15 to-amber-500/10 px-3.5 py-1.5 text-xs font-extrabold text-amber-200 shadow-[0_0_24px_rgba(245,158,11,0.22)]">
                      <VipIcon className="h-4 w-4 text-amber-300" />
                      {vipTech.tag}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <h2 className="text-2xl font-black text-white">{result.full_name}</h2>
                    <BadgeCheck className="h-6 w-6 text-amber-400" />
                  </div>

                  <p className="mt-1 text-sm text-slate-300">
                    {[result.academic_year, result.specialty].filter(Boolean).join(' • ') ||
                      CLUB_CONFIG.name}
                  </p>

                  {clubRoleInfo?.isSpecific && (
                    <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                      <Award className="h-3.5 w-3.5" />
                      {clubRoleInfo.label}
                    </span>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-amber-400/40 bg-white/10 px-3 py-1 text-xs font-bold text-amber-100">
                      {cellLabel}
                    </span>
                    {secondaryCellLabel && (
                      <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
                        {secondaryCellLabel}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t.verify.activePill}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-amber-400/30 bg-white/[0.04] p-4 text-xs">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-amber-200/60">
                      {t.verify.idLabel}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-amber-300">
                      {result.member_code}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-amber-200/60">
                      {t.verify.sinceLabel}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-white">
                      <Calendar className="h-3.5 w-3.5 text-amber-400" />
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
          ) : isValid && mishkatHonor ? (
            /* ROYAL ALGERIAN ZELLIGE & ISLAMIC GEOMETRIC VERIFICATION EDITION (Dekhissi Fatna ONLY) */
            <>
              {/* Full-card Algerian Zellige tiling + Inner inset gold geometric frame + 4 corner filigree ornaments */}
              <ZelligeBackdrop
                className="opacity-[0.17]"
                goldColor="#facc15"
                emeraldColor="#34d399"
                tileSize={58}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] ring-1 ring-amber-300/25"
              />
              <ZelligeCornerOrnaments />

              {/* Soft warm ambient golden & royal emerald radial glows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 inset-x-10 h-48 rounded-full bg-amber-400/18 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 inset-x-12 h-48 rounded-full bg-emerald-400/16 blur-3xl"
              />

              {/* Top golden filigree bar */}
              <div className="relative h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400" />

              {/* Ornate Royal Header Banner */}
              <div className="relative overflow-hidden bg-[#031712]/75 px-6 pb-5 pt-6 text-center text-white">
                <ZelligeBackdrop
                  className="opacity-[0.24]"
                  goldColor="#fbbf24"
                  emeraldColor="#10b981"
                  tileSize={44}
                />

                <div className="relative space-y-2.5">
                  <div className="flex items-center justify-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/50 bg-emerald-500/20 shadow-[0_0_16px_rgba(250,204,21,0.3)]">
                      <CheckCircle2 className="h-5 w-5 text-amber-300" />
                    </span>
                    <h1 className="text-xl font-extrabold tracking-tight text-white drop-shadow-[0_1px_10px_rgba(250,204,21,0.2)]">
                      {t.verify.validTitle}
                    </h1>
                  </div>

                  {/* Calligraphic Mishkat Ribbon */}
                  <div className="inline-flex flex-col items-center rounded-2xl border border-amber-400/45 bg-black/30 px-4 py-1.5 backdrop-blur-sm">
                    <p className="text-xs sm:text-sm font-extrabold tracking-wide text-amber-300">
                      {lang === 'ar'
                        ? `فضاء مِشكاة • « ${mishkatHonor.sloganAr} »`
                        : `${mishkatHonor.spaceName} • « ${mishkatHonor.slogan} »`}
                    </p>
                    {lang !== 'ar' && (
                      <p className="mt-0.5 text-[11px] font-bold text-emerald-200/90">
                        فضاء مِشكاة • « {mishkatHonor.sloganAr} »
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Golden Mihrab Arch Divider with Centered ۞ */}
              <MihrabArchDivider className="-mt-3 px-6" />

              <div className="relative px-6 pb-7 pt-5 sm:px-8 sm:pb-8">
                <div className="flex flex-col items-center text-center">
                  {/* Crowned Avatar with Clearly Visible Rotating 8-Point Khatam Star Halo */}
                  <div className="relative my-5 inline-flex h-44 w-44 items-center justify-center overflow-visible">
                    {/* Soft warm golden aura behind the star */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute z-0 h-36 w-36 rounded-full bg-amber-400/20 blur-2xl"
                    />
                    {/* Rotating 8-point golden Khatam star (z-0, significantly larger than w-24 avatar) */}
                    <KhatamStar
                      className="pointer-events-none absolute z-0 h-44 w-44 text-amber-400/60 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)] animate-khatam-spin"
                      strokeWidth={1.65}
                      fillOpacity={0.12}
                    />

                    {/* Avatar frame layered cleanly above at z-10 */}
                    <div className="relative z-10 rounded-[1.55rem] bg-[#041b16] p-1 ring-2 ring-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.32)]">
                      {result.avatar_url ? (
                        <img
                          src={result.avatar_url}
                          alt={result.full_name}
                          className="h-24 w-24 rounded-[1.25rem] object-cover ring-2 ring-amber-300/60"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-emerald-900 to-[#041b16] text-2xl font-extrabold text-amber-300 ring-2 ring-amber-300/60">
                          {getInitials(result.full_name)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Luminous Member Name + Gold Verified Icon */}
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <h2 className="text-2xl sm:text-[1.7rem] font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(250,204,21,0.28)]">
                      {result.full_name}
                    </h2>
                    <BadgeCheck className="h-6 w-6 shrink-0 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
                  </div>

                  {/* Primary Centerpiece Mishkat Honor Pill (Metallic Gold Shimmer + Twin Khatam Stars) */}
                  <div className="mt-3">
                    <span className="mishkat-pill-shimmer inline-flex items-center gap-2 rounded-full border border-amber-300/75 bg-gradient-to-r from-[#2c2107] via-[#4a350a] to-[#2c2107] px-4 py-1.5 text-xs sm:text-sm font-extrabold text-amber-200 shadow-[0_0_28px_rgba(234,179,8,0.26)]">
                      <KhatamStar className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={2.2} />
                      <span>{mishkatHonor.honorBadge}</span>
                      <KhatamStar className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={2.2} />
                    </span>
                  </div>

                  {/* Secondary Club Role & Academic Info (Dark Emerald Glassmorphic Pills) */}
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {clubRoleInfo?.isSpecific && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-emerald-950/75 px-3 py-1 text-xs font-bold text-amber-200 backdrop-blur-sm">
                        <Award className="h-3.5 w-3.5 text-amber-400" />
                        {clubRoleInfo.label}
                      </span>
                    )}
                    {(result.academic_year || result.specialty) && (
                      <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-black/25 px-3 py-1 text-xs font-semibold text-emerald-100/90 backdrop-blur-sm">
                        {[result.academic_year, result.specialty].filter(Boolean).join(' • ')}
                      </span>
                    )}
                  </div>

                  {/* Cells & Active Status Pills (Harmonious Dark Emerald-Gold) */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-emerald-950/70 px-3 py-1 text-xs font-bold text-emerald-200">
                      {cellLabel}
                    </span>
                    {secondaryCellLabel && (
                      <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-emerald-950/70 px-3 py-1 text-xs font-bold text-emerald-200">
                        {secondaryCellLabel}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-900/60 px-3 py-1 text-xs font-bold text-emerald-200">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                      {t.verify.activePill}
                    </span>
                  </div>
                </div>

                {/* Frosted Gold-Bordered Info Box */}
                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-amber-400/30 bg-black/30 p-4 text-xs backdrop-blur-md">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-amber-300/80">
                      {t.verify.idLabel}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-white">
                      {result.member_code}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-amber-300/80">
                      {t.verify.sinceLabel}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-white">
                      <Calendar className="h-3.5 w-3.5 text-amber-400" />
                      {formatShortDate(result.joined_at, lang)}
                    </p>
                  </div>
                </div>

                {/* Ornate Gold Horizontal Divider (— ۞ —) + Live Verification Timestamp */}
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/45 to-amber-400/20" />
                  <span className="text-xs font-bold text-amber-300/85">۞</span>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-400/45 to-amber-400/20" />
                </div>

                {checkedAt && (
                  <p className="mt-3 text-center text-[11px] font-medium text-amber-200/60">
                    {t.verify.verifiedAt}{' '}
                    {checkedAt.toLocaleString(locale, {
                      dateStyle: 'short',
                      timeStyle: 'medium',
                    })}
                  </p>
                )}
              </div>
            </>
          ) : isValid ? (
            /* STANDARD VERIFIED MEMBER CARD (Untouched White Card) */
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

                  {/* Official Club Role Highlight */}
                  {clubRoleInfo && (
                    <span
                      className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                        clubRoleInfo.isSpecific
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {clubRoleInfo.isSpecific && (
                        <Award className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {clubRoleInfo.label}
                    </span>
                  )}

                  <p className="mt-1.5 text-sm text-slate-500">
                    {[result.academic_year, result.specialty].filter(Boolean).join(' • ') ||
                      CLUB_CONFIG.name}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${cellStyle.badge}`}
                    >
                      {cellLabel}
                    </span>
                    {secondaryCellLabel && (
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${secondaryStyle.badge}`}
                      >
                        {secondaryCellLabel}
                      </span>
                    )}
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
