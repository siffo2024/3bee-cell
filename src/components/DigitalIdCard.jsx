import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { CLUB_CONFIG, LOGO_SRC, buildVerifyUrl } from '../config/clubConfig';
import { getLocalizedCellName } from '../data/clubStructure';
import { formatShortDate, getInitials } from '../data/fallbackData';
import { useLanguage } from '../context/LanguageContext';

/**
 * Carte Membre Numérique Officielle 3BEE CELL.
 * Utilise le logo officiel /logo.jpg et des accents vert émeraude + or miel.
 */
export const DigitalIdCard = forwardRef(function DigitalIdCard(
  { profile, compact = false },
  ref
) {
  const { lang, t } = useLanguage();

  if (!profile) return null;

  const memberCode = profile.member_code || profile.id?.slice(0, 8).toUpperCase();
  const verifyUrl = buildVerifyUrl(memberCode);
  const cellName = getLocalizedCellName(profile.cell?.slug, profile.cell?.name, lang);
  const joinedAt = formatShortDate(profile.approved_at || profile.created_at, lang);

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
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="truncate max-w-[200px]">{cellName}</span>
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

      {/* Footer bar */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/30 px-5 py-2.5 text-[10px] font-medium text-slate-300">
        <span className="truncate">{CLUB_CONFIG.subtitle}</span>
        <span className="shrink-0 font-mono font-bold text-amber-400">
          {profile.role === 'admin' ? t.idCard.roleAdmin : t.idCard.roleMember}
        </span>
      </div>
    </div>
  );
});
