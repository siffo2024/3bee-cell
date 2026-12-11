import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Facebook,
  IdCard,
  Instagram,
  Lock,
  Mail,
  MessageCircle,
  Unlock,
  UserPlus,
  Users,
  Youtube,
} from 'lucide-react';
import { BioLogo } from '../components/BioLogo';
import { CLUB_CONFIG } from '../config/clubConfig';
import { getLocalizedCellName } from '../data/clubStructure';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/Toast';

export function LinksHubPage() {
  const { user, profile, isApproved, isAdmin } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [copied, setCopied] = useState(false);
  const [cellGroupInfo, setCellGroupInfo] = useState(null);

  const canAccessPrivateLinks = Boolean(user && (isApproved || isAdmin));

  useEffect(() => {
    let active = true;

    async function fetchCellLink() {
      if (!canAccessPrivateLinks) {
        setCellGroupInfo(null);
        return;
      }
      try {
        const { data, error } = await supabase.rpc('get_my_cell_whatsapp');
        if (active && data && !error) {
          setCellGroupInfo(data);
        }
      } catch {
        // Ignore gracefully
      }
    }

    fetchCellLink();
    return () => {
      active = false;
    };
  }, [canAccessPrivateLinks]);

  const handleLockedClick = () => {
    if (user && !isApproved) {
      showToast({
        type: 'warning',
        title: t.linksPage.pendingToastTitle,
        description: t.linksPage.pendingToastDesc,
        duration: 5500,
      });
      navigate('/register', {
        state: { fromGatedLink: true, reason: 'pending' },
      });
      return;
    }

    showToast({
      type: 'warning',
      title: t.linksPage.lockedToastTitle,
      description: t.linksPage.lockedToastDesc,
      duration: 5500,
    });
    navigate('/register', {
      state: { fromGatedLink: true, reason: 'unauthenticated' },
    });
  };

  const handleCopyHubUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore restricted clipboard
    }
  };

  const publicLinks = [
    {
      title: t.linksPage.instagramTitle,
      subtitle: `${CLUB_CONFIG.instagramHandle} • ${t.linksPage.instagramSub}`,
      href: CLUB_CONFIG.links.instagram,
      icon: Instagram,
      accent: 'from-pink-500 via-rose-500 to-amber-500',
    },
    {
      title: t.linksPage.facebookTitle,
      subtitle: `${CLUB_CONFIG.name} • ${t.linksPage.facebookSub}`,
      href: CLUB_CONFIG.links.facebook,
      icon: Facebook,
      accent: 'from-blue-600 to-sky-500',
    },
    {
      title: t.linksPage.youtubeTitle,
      subtitle: t.linksPage.youtubeSub,
      href: CLUB_CONFIG.links.youtube,
      icon: Youtube,
      accent: 'from-rose-600 to-red-500',
    },
    {
      title: t.linksPage.emailTitle,
      subtitle: `${CLUB_CONFIG.email} • ${t.linksPage.emailSub}`,
      href: CLUB_CONFIG.links.email,
      icon: Mail,
      accent: 'from-slate-700 to-slate-900',
    },
  ];

  const myPrimaryCellLabel = getLocalizedCellName(
    profile?.cell?.slug || cellGroupInfo?.cell_slug,
    cellGroupInfo?.cell_name || profile?.cell?.name,
    lang
  );

  const hasSecondaryCell = Boolean(
    canAccessPrivateLinks &&
      (profile?.secondary_cell_id ||
        profile?.secondary_cell?.id ||
        cellGroupInfo?.secondary_cell_id)
  );

  const mySecondaryCellLabel = hasSecondaryCell
    ? getLocalizedCellName(
        profile?.secondary_cell?.slug || cellGroupInfo?.secondary_cell_slug,
        cellGroupInfo?.secondary_cell_name || profile?.secondary_cell?.name,
        lang
      )
    : null;

  const privateGroupLinks = [
    {
      id: 'general-instagram-group',
      title: t.linksPage.generalGroupTitle,
      subtitle: t.linksPage.generalGroupSub,
      href: CLUB_CONFIG.links.generalInstagramGroup,
      icon: Instagram,
      accent: 'from-amber-500 via-pink-500 to-purple-600',
    },
    {
      id: 'cell-instagram-group',
      title: t.linksPage.cellGroupTitle,
      subtitle: canAccessPrivateLinks
        ? `${t.linksPage.cellGroupSubOpen} ${myPrimaryCellLabel}`
        : t.linksPage.cellGroupSubLocked,
      href: cellGroupInfo?.whatsapp_link || CLUB_CONFIG.links.generalInstagramGroup,
      icon: MessageCircle,
      accent: 'from-emerald-500 to-teal-600',
    },
    ...(hasSecondaryCell
      ? [
          {
            id: 'secondary-cell-instagram-group',
            title: t.linksPage.secondaryCellGroupTitle,
            subtitle: `${t.linksPage.cellGroupSubOpen} ${mySecondaryCellLabel}`,
            href:
              cellGroupInfo?.secondary_whatsapp_link ||
              CLUB_CONFIG.links.generalInstagramGroup,
            icon: MessageCircle,
            accent: 'from-teal-500 to-cyan-600',
          },
        ]
      : []),
    {
      id: 'internal-announcements',
      title: t.linksPage.internalChannelTitle,
      subtitle: t.linksPage.internalChannelSub,
      href: CLUB_CONFIG.links.announcementsChannel,
      icon: Bell,
      accent: 'from-amber-500 to-emerald-600',
    },
  ];

  return (
    <div className="min-h-[82vh] bg-slate-950 bio-dark-grid px-4 py-12 text-white">
      <div className="mx-auto max-w-md space-y-6 animate-fade-up">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <BioLogo size="xl" showText={false} dark />
          <div className="mt-4 inline-flex items-center gap-1.5">
            <h1 className="text-2xl font-black tracking-tight text-white">
              <span className="text-amber-400">3BEE</span>{' '}
              <span className="text-emerald-400">CELL</span>
            </h1>
            <BadgeCheck className="h-5 w-5 text-amber-400" />
          </div>
          <p className="mt-1 text-[11px] font-semibold text-slate-300">
            {CLUB_CONFIG.subtitle}
          </p>
          <p className="mt-2.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1 text-xs font-bold text-amber-300">
            « {CLUB_CONFIG.slogan[lang]} »
          </p>
        </div>

        {/* Highlighted Join CTA (for guests or pending) */}
        {!canAccessPrivateLinks && (
          <Link
            to="/register"
            className="group flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 p-4 text-slate-950 shadow-xl shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition-all"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/15">
                <UserPlus className="h-5 w-5 text-slate-950" />
              </div>
              <div>
                <p className="text-sm font-extrabold">{t.linksPage.joinTitle}</p>
                <p className="text-xs font-semibold text-slate-900/80">
                  {t.linksPage.joinSub} {CLUB_CONFIG.academicSeason}
                </p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </Link>
        )}

        {/* PRIVATE GATED INSTAGRAM GROUPS SECTION */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              {t.linksPage.privateSection}
            </p>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                canAccessPrivateLinks
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                  : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30'
              }`}
            >
              {canAccessPrivateLinks ? (
                <>
                  <Unlock className="h-3 w-3" />
                  {t.linksPage.unlockedBadge}
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" />
                  {t.linksPage.lockedBadge}
                </>
              )}
            </span>
          </div>

          {!canAccessPrivateLinks && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>{t.linksPage.lockedBanner}</p>
            </div>
          )}

          {privateGroupLinks.map((item) => {
            const Icon = item.icon;
            if (canAccessPrivateLinks) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 backdrop-blur-md hover:border-amber-400/50 hover:bg-emerald-500/15 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{item.title}</p>
                      <p className="truncate text-xs text-emerald-200/80">{item.subtitle}</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-emerald-300 group-hover:text-amber-300 transition-colors" />
                </a>
              );
            }

            // LOCKED STATE: Never renders external href; redirects to /#/register with toast
            return (
              <button
                key={item.id}
                type="button"
                onClick={handleLockedClick}
                className="group flex w-full items-center justify-between gap-3.5 rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-start backdrop-blur-md hover:border-amber-400/45 hover:bg-white/[0.09] active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white opacity-80 shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="absolute -bottom-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-950 ring-1 ring-amber-400/60">
                      <Lock className="h-3 w-3 text-amber-400" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-100">{item.title}</p>
                    <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                </div>
                <Lock className="h-4 w-4 shrink-0 text-amber-400/90 group-hover:scale-110 transition-transform" />
              </button>
            );
          })}
        </div>

        {/* PUBLIC OFFICIAL LINKS */}
        <div className="space-y-3 pt-1">
          <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t.linksPage.publicSection}
          </p>
          {publicLinks.map((item) => {
            const Icon = item.icon;
            const isMail = item.href.startsWith('mailto:');
            return (
              <a
                key={item.title}
                href={item.href}
                target={isMail ? undefined : '_blank'}
                rel={isMail ? undefined : 'noopener noreferrer'}
                className="group flex items-center justify-between gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md hover:border-emerald-400/40 hover:bg-white/[0.1] active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{item.title}</p>
                    <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-400 transition-colors" />
              </a>
            );
          })}
        </div>

        {/* Quick Platform Shortcuts */}
        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <Link
            to="/events"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center text-xs font-semibold text-slate-200 hover:border-amber-400/40 hover:text-amber-300 transition-colors"
          >
            <Calendar className="h-4 w-4 text-emerald-400" />
            {t.linksPage.shortcutEvents}
          </Link>
          <Link
            to="/cells"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center text-xs font-semibold text-slate-200 hover:border-amber-400/40 hover:text-amber-300 transition-colors"
          >
            <Users className="h-4 w-4 text-amber-400" />
            {t.linksPage.shortcutCells}
          </Link>
          <Link
            to="/portal"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center text-xs font-semibold text-slate-200 hover:border-amber-400/40 hover:text-amber-300 transition-colors"
          >
            <IdCard className="h-4 w-4 text-emerald-400" />
            {t.linksPage.shortcutCard}
          </Link>
        </div>

        {/* Copy bio link button */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={handleCopyHubUrl}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-amber-400/40 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                {t.linksPage.copiedBtn}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {t.linksPage.copyBtn}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
