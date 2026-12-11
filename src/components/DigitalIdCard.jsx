import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Award, BadgeCheck, Code2, ShieldCheck, Terminal } from 'lucide-react';
import { CLUB_CONFIG, LOGO_SRC, buildVerifyUrl } from '../config/clubConfig';
import { getLocalizedCellName, resolveOfficialClubRole } from '../data/clubStructure';
import { formatShortDate, getInitials } from '../data/fallbackData';
import { getVipTechProfile } from '../utils/vipTechCard';
import { useLanguage } from '../context/LanguageContext';

/**
 * Carte Membre Numérique Officielle 3BEE CELL.
 * - Supporte 1 ou 2 cellules (primaire + secondaire optionnelle)
 * - Affiche le poste officiel (`club_role` ou détection automatique Bureau/Cellule)
 * - Applique le thème exclusif Obsidian & Brushed Honey-Gold VIP Tech uniquement pour
 *   Brahmi Soufiane & Benchekor Fadi (séparé des cartes standards).
 */
export const DigitalIdCard = forwardRef(function DigitalIdCard(
  { profile, compact = false },
  ref
) {
  const { lang, t } = useLanguage();

  if (!profile) return null;

  const memberCode = profile.member_code || profile.id?.slice(0, 8).toUpperCase();
  const verifyUrl = buildVerifyUrl(memberCode);

  const primaryCellSlug = profile.cell?.slug || profile.cell_slug;
  const primaryCellRawName = profile.cell?.name || profile.cell_name;
  const primaryCellName = getLocalizedCellName(primaryCellSlug, primaryCellRawName, lang);

  const secondaryCellSlug = profile.secondary_cell?.slug || profile.secondary_cell_slug;
  const secondaryCellRawName = profile.secondary_cell?.name || profile.secondary_cell_name;
  const hasSecondaryCell = Boolean(
    profile.secondary_cell_id || profile.secondary_cell?.id || secondaryCellRawName
  );
  const secondaryCellName = hasSecondaryCell
    ? getLocalizedCellName(secondaryCellSlug, secondaryCellRawName, lang)
    : null;

  const clubRoleInfo = resolveOfficialClubRole(profile, lang);
  const vipTech = getVipTechProfile(profile.full_name, lang);
  const joinedAt = formatShortDate(profile.approved_at || profile.created_at, lang);

  // =========================================================================
  // EXCLUSIVE OBSIDIAN BLACK & BRUSHED HONEY-GOLD VIP TECH CARD
  // =========================================================================
  if (vipTech) {
    const VipIcon = vipTech.icon === 'Terminal' ? Terminal : Code2;

    return (
      <div
        ref={ref}
        className={`vip-gold-shimmer relative w-full overflow-hidden rounded-[1.75rem] border border-amber-400/60 bg-[#05080a] bg-gradient-to-br from-[#05080a] via-[#0b1316] to-[#070b0d] text-white shadow-[0_22px_55px_-12px_rgba(234,179,8,0.28)] select-none ${
          compact ? 'max-w-sm' : 'max-w-[420px]'
        }`}
      >
        {/* Brushed metallic gold top strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-500" />

        {/* Subtle circuit / hex geometric background pattern */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="vip-hex-circuit" width="44" height="38" patternUnits="userSpaceOnUse">
              <path
                d="M11 0 L33 0 L44 19 L33 38 L11 38 L0 19 Z"
                fill="none"
                stroke="#eab308"
                strokeWidth="0.7"
              />
              <circle cx="11" cy="0" r="1.4" fill="#facc15" />
              <circle cx="44" cy="19" r="1.4" fill="#10b981" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#vip-hex-circuit)" />
        </svg>

        {/* Soft ambient obsidian-gold sheen glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-16 h-48 w-48 rounded-full bg-amber-400/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -start-12 h-44 w-44 rounded-full bg-emerald-500/12 blur-3xl"
        />

        <div className="relative p-5 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/70">
                <img
                  src={LOGO_SRC}
                  alt={CLUB_CONFIG.name}
                  crossOrigin="anonymous"
                  className="h-full w-full object-contain rounded-lg"
                />
              </div>
              <div>
                <p className="text-sm font-black tracking-tight text-white leading-none">
                  <span className="text-amber-300">3BEE</span>{' '}
                  <span className="text-amber-100">CELL</span>
                </p>
                <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-amber-400">
                  {vipTech.editionLabel}
                </p>
              </div>
            </div>

            <div className="text-end">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 shadow-sm shadow-amber-500/20">
                <BadgeCheck className="h-3.5 w-3.5 text-amber-400" />
                VIP • {t.idCard.active}
              </span>
              <p className="mt-1 font-mono text-[10px] font-semibold text-amber-200/70">
                {CLUB_CONFIG.academicSeason}
              </p>
            </div>
          </div>

          {/* Glowing VIP Tech Role Pill */}
          <div className="mt-4">
            <span className="inline-flex items-center gap-2 rounded-xl border border-amber-400/55 bg-gradient-to-r from-amber-500/20 via-yellow-400/15 to-amber-500/10 px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.22)]">
              <VipIcon className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{vipTech.tag}</span>
            </span>
          </div>

          {/* Member Identity Row */}
          <div className="mt-4 flex items-center gap-4">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                crossOrigin="anonymous"
                className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-amber-400/75 shadow-lg shadow-amber-500/20"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/25 via-yellow-500/10 to-slate-900 text-2xl font-black text-amber-300 ring-2 ring-amber-400/65">
                {getInitials(profile.full_name)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-black tracking-tight text-white">
                {profile.full_name}
              </h3>
              <p className="mt-0.5 truncate text-xs text-slate-300">
                {profile.academic_year || CLUB_CONFIG.name}
                {profile.specialty ? ` • ${profile.specialty}` : ''}
              </p>

              {/* Official Club Role if also set */}
              {clubRoleInfo.isSpecific && (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{clubRoleInfo.label}</span>
                </p>
              )}

              {/* 1 or 2 Cells */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-amber-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span className="truncate max-w-[175px]">{primaryCellName}</span>
                </span>
                {secondaryCellName && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="truncate max-w-[175px]">{secondaryCellName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Brushed gold dashed divider */}
          <div className="my-5 border-t border-dashed border-amber-400/35" />

          {/* Bottom metadata + QR Code */}
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-200/60">
                  {t.idCard.memberId}
                </p>
                <p className="mt-0.5 font-mono text-sm font-extrabold tracking-wider text-amber-300">
                  {memberCode}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-200/60">
                  {t.idCard.validatedOn}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-200">{joinedAt}</p>
              </div>
              <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                <span>{t.idCard.scanPrompt}</span>
              </div>
            </div>

            <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-lg shadow-amber-500/15 ring-2 ring-amber-400/75">
              <QRCodeSVG
                value={verifyUrl}
                size={92}
                level="M"
                bgColor="#ffffff"
                fgColor="#05080a"
                includeMargin={false}
              />
            </div>
          </div>
        </div>

        {/* Metallic Obsidian Footer Bar */}
        <div className="relative flex items-center justify-between gap-2 border-t border-amber-400/25 bg-black/50 px-5 py-2.5 text-[10px] font-semibold text-amber-200/80">
          <span className="truncate font-mono tracking-wider text-amber-300">
            {vipTech.editionLabel}
          </span>
          <span className="shrink-0 truncate max-w-[165px] font-bold text-amber-400">
            {clubRoleInfo.isSpecific ? clubRoleInfo.label : 'TECH CORE'}
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STANDARD 3BEE CELL MEMBER CARD (Emerald / Forest Slate / Honey-Gold)
  // =========================================================================
  return (
    <div
      ref={ref}
      className={`id-card-sheen relative w-full overflow-hidden rounded-[1.75rem] bg-slate-950 text-white shadow-2xl shadow-slate-950/35 ring-1 ring-amber-400/35 select-none ${
        compact ? 'max-w-sm' : 'max-w-[420px]'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 15%, rgba(16, 185, 129, 0.28), transparent 46%), radial-gradient(circle at 88% 12%, rgba(234, 179, 8, 0.22), transparent 40%), radial-gradient(circle at 90% 88%, rgba(20, 184, 166, 0.22), transparent 48%), linear-gradient(145deg, #09121e 0%, #0f172a 55%, #071915 100%)',
      }}
    >
      {/* Top Honey-Gold + Emerald accent strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-emerald-500" />

      <div className="p-5 sm:p-6">
        {/* Card header with official logo.jpg */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-md ring-2 ring-amber-400/50">
              <img
                src={LOGO_SRC}
                alt={CLUB_CONFIG.name}
                crossOrigin="anonymous"
                className="h-full w-full object-contain rounded-lg"
              />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-white leading-none">
                <span className="text-amber-400">3BEE</span>{' '}
                <span className="text-emerald-400">CELL</span>
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300/90">
                {t.idCard.officialBadge}
              </p>
            </div>
          </div>

          <div className="text-end">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/35">
              <BadgeCheck className="h-3.5 w-3.5" />
              {t.idCard.active}
            </span>
            <p className="mt-1 text-[10px] font-medium text-slate-400">
              {CLUB_CONFIG.academicSeason}
            </p>
          </div>
        </div>

        {/* Member identity row */}
        <div className="mt-5 flex items-center gap-4">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              crossOrigin="anonymous"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-amber-400/55 shadow-lg"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/25 to-amber-500/20 text-2xl font-extrabold text-amber-300 ring-2 ring-amber-400/45">
              {getInitials(profile.full_name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-white">
              {profile.full_name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-slate-300">
              {profile.academic_year || CLUB_CONFIG.name}
              {profile.specialty ? ` • ${profile.specialty}` : ''}
            </p>

            {/* Official Club Role Highlight */}
            {clubRoleInfo.isSpecific && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                <Award className="h-3 w-3 shrink-0" />
                <span className="truncate max-w-[205px]">{clubRoleInfo.label}</span>
              </div>
            )}

            {/* 1 or 2 Cell Badges */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="truncate max-w-[190px]">{primaryCellName}</span>
              </span>
              {secondaryCellName && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold text-teal-200 ring-1 ring-teal-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  <span className="truncate max-w-[190px]">{secondaryCellName}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-5 border-t border-dashed border-amber-300/25" />

        {/* Bottom row: Member metadata + Scannable QR Code */}
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {t.idCard.memberId}
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold tracking-wider text-amber-300">
                {memberCode}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {t.idCard.validatedOn}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-200">{joinedAt}</p>
            </div>
            <div className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.idCard.scanPrompt}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-lg ring-2 ring-amber-400/50">
            <QRCodeSVG
              value={verifyUrl}
              size={92}
              level="M"
              bgColor="#ffffff"
              fgColor="#0f172a"
              includeMargin={false}
            />
          </div>
        </div>
      </div>

      {/* Footer bar displaying official club role prominently */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/30 px-5 py-2.5 text-[10px] font-medium text-slate-300">
        <span className="truncate">{CLUB_CONFIG.subtitle}</span>
        <span className="shrink-0 max-w-[165px] truncate font-bold text-amber-400">
          {clubRoleInfo.label}
        </span>
      </div>
    </div>
  );
});
