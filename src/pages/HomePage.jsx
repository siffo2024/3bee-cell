import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Instagram,
  Link2,
  MapPin,
  Microscope,
  QrCode,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { BioLogo } from '../components/BioLogo';
import { CellIcon } from '../components/CellIcon';
import { CLUB_CONFIG } from '../config/clubConfig';
import {
  ABOUT_TEXT,
  EXECUTIVE_COUNCIL,
  LEADERSHIP_TEAM,
  localizeCell,
} from '../data/clubStructure';
import { CELL_PUBLIC_COLUMNS, isMissingSchemaError, supabase } from '../lib/supabase';
import {
  EVENT_TYPE_META,
  FALLBACK_CELLS,
  FALLBACK_EVENTS,
  formatEventDate,
  formatEventTime,
  getCellStyle,
  splitAndSortEvents,
} from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function HomePage() {
  const { user, isApproved } = useAuth();
  const { lang, t } = useLanguage();

  const [stats, setStats] = useState({
    approved_members: 42,
    total_cells: 6,
    upcoming_events: 4,
    total_events: 12,
  });
  const [cells, setCells] = useState(FALLBACK_CELLS);
  const [allEvents, setAllEvents] = useState(FALLBACK_EVENTS);
  const [homeEventTab, setHomeEventTab] = useState('upcoming'); // 'upcoming' | 'archive'
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [statsRes, cellsRes, eventsRes] = await Promise.all([
          supabase.rpc('get_club_stats'),
          supabase
            .from('cells')
            .select(CELL_PUBLIC_COLUMNS)
            .order('display_order', { ascending: true }),
          supabase
            .from('events')
            .select('id, title, description, event_type, event_date, end_date, location')
            .eq('is_public', true)
            .order('event_date', { ascending: false })
            .limit(24),
        ]);

        if (!active) return;

        if (isMissingSchemaError(cellsRes.error) || isMissingSchemaError(eventsRes.error)) {
          setUsingFallback(true);
          return;
        }

        if (statsRes.data && !statsRes.error) {
          setStats({
            approved_members: statsRes.data.approved_members ?? 0,
            total_cells: Math.max(6, statsRes.data.total_cells ?? 6),
            upcoming_events: statsRes.data.upcoming_events ?? 0,
            total_events: statsRes.data.total_events ?? 0,
          });
        }

        if (cellsRes.data && cellsRes.data.length >= 6) {
          setCells(cellsRes.data);
        }

        if (eventsRes.data && !eventsRes.error) {
          setAllEvents(eventsRes.data);
          const split = splitAndSortEvents(eventsRes.data);
          if (split.upcoming.length === 0 && split.archived.length > 0) {
            setHomeEventTab('archive');
          }
        }
      } catch (err) {
        console.warn('[3BEE CELL] Preview fallback:', err);
        if (active) setUsingFallback(true);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const { upcoming: upcomingEvents, archived: archivedEvents } = useMemo(
    () => splitAndSortEvents(allEvents),
    [allEvents]
  );

  const displayedHomeEvents =
    homeEventTab === 'upcoming' ? upcomingEvents.slice(0, 3) : archivedEvents.slice(0, 3);

  const localizedCells = cells.map((c) => localizeCell(c, lang));
  const councilTotal = LEADERSHIP_TEAM.length + EXECUTIVE_COUNCIL.length;

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-slate-950 bio-dark-grid text-white">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left / Start column */}
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t.home.officialClub} • {t.home.season} {CLUB_CONFIG.academicSeason}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                <BioLogo size="xl" showText={false} dark />
                <div>
                  <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
                    <span className="text-amber-400">3BEE</span>{' '}
                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-300 bg-clip-text text-transparent">
                      CELL
                    </span>
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm font-semibold tracking-wide text-slate-300">
                    {CLUB_CONFIG.subtitle}
                  </p>
                </div>
              </div>

              {/* Official Slogan Highlight */}
              <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-transparent px-5 py-3.5 backdrop-blur-md">
                <p className="text-base sm:text-xl font-extrabold text-amber-300 leading-snug">
                  « {CLUB_CONFIG.slogan[lang]} »
                </p>
                <p className="mt-1 text-xs text-slate-300">{CLUB_CONFIG.university[lang]}</p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                {user ? (
                  <Link
                    to="/portal"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-[0.99] transition-all"
                  >
                    <QrCode className="h-4 w-4" />
                    {isApproved ? t.home.heroCtaMember : t.home.heroCtaPending}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 hover:brightness-105 active:scale-[0.99] transition-all"
                  >
                    <UserPlus className="h-4 w-4" />
                    {t.home.heroCtaJoin}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                )}

                <Link
                  to="/cells"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:border-amber-400/40 hover:bg-white/10 transition-colors"
                >
                  <Users className="h-4 w-4 text-emerald-400" />
                  {t.home.heroCtaCells}
                </Link>

                <Link
                  to="/links"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3.5 text-sm font-semibold text-slate-300 hover:text-amber-300 transition-colors"
                >
                  <Link2 className="h-4 w-4" />
                  {t.home.heroCtaLinks}
                </Link>
              </div>
            </div>

            {/* Right / End column: Preview card */}
            <div className="lg:col-span-5 animate-fade-up">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-emerald-500/25 via-amber-400/20 to-transparent blur-2xl" />
                <div className="relative rounded-3xl border border-amber-400/25 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl animate-float-slow">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <BioLogo size="sm" showText={false} dark />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                          {t.home.previewTitle}
                        </p>
                        <p className="text-sm font-semibold text-white">{t.home.previewSub}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                      {t.home.previewActive}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {[
                      {
                        icon: CheckCircle2,
                        title: t.home.previewF1Title,
                        desc: t.home.previewF1Desc,
                        color: 'text-emerald-400',
                      },
                      {
                        icon: Instagram,
                        title: t.home.previewF2Title,
                        desc: t.home.previewF2Desc,
                        color: 'text-amber-400',
                      },
                      {
                        icon: Calendar,
                        title: t.home.previewF3Title,
                        desc: t.home.previewF3Desc,
                        color: 'text-teal-300',
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.title}
                          className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3.5"
                        >
                          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${item.color}`} />
                          <div>
                            <p className="text-sm font-semibold text-white">{item.title}</p>
                            <p className="text-xs leading-relaxed text-slate-400">{item.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* QUICK STATS */}
          <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                label: t.home.statsMembers,
                value: stats.approved_members,
                suffix: usingFallback ? '+' : '',
                icon: Users,
                accent: 'text-emerald-400',
              },
              {
                label: t.home.statsCells,
                value: stats.total_cells,
                suffix: '',
                icon: Microscope,
                accent: 'text-amber-400',
              },
              {
                label: t.home.statsEvents,
                value: stats.upcoming_events,
                suffix: '',
                icon: Calendar,
                accent: 'text-teal-300',
              },
              {
                label: t.home.statsCouncil,
                value: councilTotal,
                suffix: '',
                icon: Award,
                accent: 'text-amber-400',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                    <Icon className={`h-4 w-4 ${stat.accent}`} />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {stat.value}
                    <span className="text-amber-400">{stat.suffix}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {usingFallback && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-900">
          {t.home.previewModeNotice}
        </div>
      )}

      {/* OFFICIAL ABOUT US SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="overflow-hidden rounded-[2rem] border border-emerald-200/70 bg-white shadow-xl shadow-slate-900/5">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-amber-400 to-emerald-600" />
          <div className="p-7 sm:p-10 lg:p-12">
            <div className="mx-auto max-w-4xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-800">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                {t.home.aboutBadge}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {t.home.aboutTitle}
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-loose text-slate-700">
                {ABOUT_TEXT[lang]}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  icon: Microscope,
                  title: t.home.pillar1Title,
                  desc: t.home.pillar1Desc,
                  accent: 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600',
                },
                {
                  icon: Sparkles,
                  title: t.home.pillar2Title,
                  desc: t.home.pillar2Desc,
                  accent: 'bg-amber-50 text-amber-700 group-hover:bg-amber-500',
                },
                {
                  icon: Users,
                  title: t.home.pillar3Title,
                  desc: t.home.pillar3Desc,
                  accent: 'bg-teal-50 text-teal-700 group-hover:bg-teal-600',
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="group rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6 hover:-translate-y-1 hover:border-amber-300 hover:bg-white hover:shadow-lg transition-all"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors group-hover:text-white ${pillar.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">{pillar.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* THE 6 OFFICIAL CELLS PREVIEW */}
      <section className="border-y border-slate-200/80 bg-white bio-grid-pattern">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                {t.home.orgEyebrow}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {t.home.cellsTitle}
              </h2>
            </div>
            <Link
              to="/cells"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-amber-700 transition-colors"
            >
              {t.home.cellsAllLink}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {localizedCells.map((cell) => {
              const style = getCellStyle(cell.accent_color);
              return (
                <div
                  key={cell.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${style.iconBg}`}
                      >
                        <CellIcon name={cell.icon} className="h-5 w-5" />
                      </div>
                      <span className="text-xl" aria-hidden="true">
                        {cell.emoji}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-slate-900">
                      {cell.localizedName}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {cell.localizedShort}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="truncate text-[11px] font-semibold text-slate-500">
                      {cell.officers?.[0]
                        ? `${cell.officers[0].title}: ${cell.officers[0].name}`
                        : ''}
                    </span>
                    <Link
                      to={`/register?cell=${encodeURIComponent(cell.slug)}`}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-amber-700"
                    >
                      {t.home.applyCell}
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* UPCOMING VS. ARCHIVE EVENTS PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              {t.home.agendaEyebrow}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {t.home.eventsTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setHomeEventTab('upcoming')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  homeEventTab === 'upcoming'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {t.home.upcomingTab}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    homeEventTab === 'upcoming'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {upcomingEvents.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHomeEventTab('archive')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  homeEventTab === 'archive'
                    ? 'bg-slate-950 text-amber-400 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Archive className="h-3.5 w-3.5" />
                {t.home.archiveTab}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    homeEventTab === 'archive'
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {archivedEvents.length}
                </span>
              </button>
            </div>

            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-amber-700 transition-colors"
            >
              {t.home.eventsAllLink}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        {displayedHomeEvents.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Calendar className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              {homeEventTab === 'upcoming' ? t.home.upcomingEmpty : t.home.archiveEmpty}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {displayedHomeEvents.map((ev) => {
              const typeMeta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.workshop;
              const isArchive = homeEventTab === 'archive';
              return (
                <article
                  key={ev.id}
                  className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition-all hover:shadow-lg ${
                    isArchive
                      ? 'border-amber-200/75 bg-gradient-to-b from-white to-amber-50/30 hover:border-amber-300'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isArchive ? (
                          <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            {t.eventsPage.completedBadge}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <Clock className="h-3 w-3" />
                            {t.eventsPage.upcomingBadge}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeMeta.badgeClass}`}
                        >
                          {t.eventTypes[ev.event_type] || t.eventTypes.workshop}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {formatEventTime(ev.event_date, lang)}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-base font-bold leading-snug text-slate-900">
                      {ev.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {ev.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <p className="flex items-center gap-2 font-medium text-slate-700">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      {formatEventDate(ev.event_date, lang)}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM JOIN CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-amber-400/25 bg-slate-950 px-6 py-12 text-center text-white shadow-2xl sm:px-12 sm:py-16 bio-dark-grid">
          <div className="mx-auto max-w-2xl space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
              « {CLUB_CONFIG.slogan[lang]} »
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              {t.home.ctaTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.home.ctaDesc}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-400 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-105 transition-all"
              >
                <UserPlus className="h-4 w-4" />
                {t.home.ctaBtn}
              </Link>
              <Link
                to="/links"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                {t.home.ctaLinks}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
