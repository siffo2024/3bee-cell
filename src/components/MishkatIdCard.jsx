import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { CLUB_CONFIG, LOGO_SRC, buildVerifyUrl } from '../config/clubConfig';
import { formatShortDate, getInitials } from '../data/fallbackData';
import {
  KhatamStar,
  ZelligeBackdrop,
  ZelligeCornerOrnaments,
} from './ZelligePattern';
import { useLanguage } from '../context/LanguageContext';

/**
 * Carte Numérique Exclusive — Édition Spéciale Zellige "فضاء مِشكاة" (Mishkat Space).
 * Réservée exclusivement à la responsable de l'espace Mishkat (دخيسي فاطنة / Dekhissi Fatna).
 * 100 % compatible avec l'export PNG haute résolution (html-to-image) et le mode plein écran.
 */
export const MishkatIdCard = forwardRef(function MishkatIdCard(
  { profile, mishkat, compact = false },
  ref
) {
  const { lang, t } = useLanguage();

  if (!profile || !mishkat) return null;

  const memberCode = profile.member_code || profile.id?.slice(0, 8).toUpperCase();
  const verifyUrl = buildVerifyUrl(memberCode);
  const joinedAt = formatShortDate(profile.approved_at || profile.created_at, lang);

  return (
    <div
      ref={ref}
      className={`vip-gold-shimmer relative w-full overflow-hidden rounded-[1.85rem] border-2 border-amber-400/60 bg-[#041d18] bg-gradient-to-br from-[#041d18] via-[#0a362c] to-[#041714] text-white shadow-[0_24px_60px_-14px_rgba(16,185,129,0.32)] select-none ${
        compact ? 'max-w-sm' : 'max-w-[420px]'
      }`}
    >
      {/* Top royal gold-emerald filigree bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400" />

      {/* Intricate Algerian Zellige inline SVG tiling backdrop */}
      <ZelligeBackdrop className="opacity-[0.17]" goldColor="#facc15" emeraldColor="#34d399" tileSize={58} />

      {/* Soft ambient emerald & warm gold glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 inset-x-10 h-44 rounded-full bg-amber-400/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -end-12 h-48 w-48 rounded-full bg-emerald-400/18 blur-3xl"
      />

      {/* Subtle glowing 8-point Islamic star watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-4 top-20 text-amber-300/[0.09]"
      >
        <KhatamStar className="h-44 w-44" strokeWidth={1.2} />
      </div>

      {/* Inner double geometric gold frame + corner filigree accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[1.35rem] ring-1 ring-amber-300/30"
      />
      <ZelligeCornerOrnaments />

      <div className="relative p-5 sm:p-6">
        {/* Refined Top Header Pill: فضاء مِشكاة • MISHKAT SPACE */}
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-black/30 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.14em] text-amber-200 backdrop-blur-sm shadow-sm">
            <KhatamStar className="h-3.5 w-3.5 text-amber-300" strokeWidth={2.2} />
            <span>{mishkat.headerPill}</span>
            <KhatamStar className="h-3.5 w-3.5 text-amber-300" strokeWidth={2.2} />
          </div>
          <p className="mt-1.5 text-xs font-extrabold tracking-wide text-amber-300">
            « {mishkat.sloganAr} »
            {lang !== 'ar' && (
              <span className="ms-1.5 text-[10px] font-semibold text-emerald-200/90">
                — {mishkat.slogan}
              </span>
            )}
          </p>
        </div>

        {/* Brand logo + Active badge row */}
        <div className="mt-4 flex items-center justify-between gap-3 border-y border-amber-300/20 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-md ring-2 ring-amber-400/60">
              <img
                src={LOGO_SRC}
                alt={CLUB_CONFIG.name}
                crossOrigin="anonymous"
                className="h-full w-full object-contain rounded-lg"
              />
            </div>
            <div>
              <p className="text-xs font-black tracking-tight text-white leading-none">
                <span className="text-amber-300">3BEE</span>{' '}
                <span className="text-emerald-300">CELL</span>
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-emerald-200/85">
                {CLUB_CONFIG.academicSeason}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            <BadgeCheck className="h-3.5 w-3.5 text-amber-300" />
            {t.idCard.active}
          </span>
        </div>

        {/* Identity Row */}
        <div className="mt-4 flex items-center gap-4">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              crossOrigin="anonymous"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-amber-400/75 shadow-lg shadow-black/40"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-800/80 to-amber-500/25 text-2xl font-extrabold text-amber-200 ring-2 ring-amber-400/65">
              {getInitials(profile.full_name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-white">
              {profile.full_name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-emerald-100/80">
              {profile.academic_year || CLUB_CONFIG.name}
              {profile.specialty ? ` • ${profile.specialty}` : ''}
            </p>

            {/* Ornate Gold-Emerald Mishkat Head Badge */}
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-gradient-to-r from-amber-500/25 via-yellow-400/15 to-emerald-500/25 px-3 py-1 text-[11px] font-extrabold text-amber-200 shadow-sm shadow-amber-500/15">
              <KhatamStar className="h-3.5 w-3.5 shrink-0 text-amber-300" strokeWidth={2.2} />
              <span className="truncate max-w-[205px]">{mishkat.compactRoleTitle}</span>
            </div>
          </div>
        </div>

        {/* Geometric gold divider */}
        <div className="my-4 flex items-center gap-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          <KhatamStar className="h-3.5 w-3.5 text-amber-300/80" strokeWidth={2} />
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
        </div>

        {/* Bottom Metadata + Scannable QR Code */}
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70">
                {t.idCard.memberId}
              </p>
              <p className="mt-0.5 font-mono text-sm font-extrabold tracking-wider text-amber-300">
                {memberCode}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70">
                {t.idCard.validatedOn}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-white">{joinedAt}</p>
            </div>
            <div className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-200/80">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              <span>{t.idCard.scanPrompt}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-lg shadow-black/35 ring-2 ring-amber-400/70">
            <QRCodeSVG
              value={verifyUrl}
              size={92}
              level="M"
              bgColor="#ffffff"
              fgColor="#041d18"
              includeMargin={false}
            />
          </div>
        </div>
      </div>

      {/* Ornate Footer Strip */}
      <div className="relative flex items-center justify-between gap-2 border-t border-amber-400/25 bg-black/35 px-5 py-2.5 text-[10px] font-semibold text-amber-200/90">
        <span className="truncate">{mishkat.spaceName} • 3BEE CELL</span>
        <span className="shrink-0 font-bold text-amber-300">۞ {mishkat.sloganAr}</span>
      </div>
    </div>
  );
});
