import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { isMissingSchemaError, supabase } from '../lib/supabase';
import {
  EVENT_TYPE_META,
  FALLBACK_EVENTS,
  formatEventTime,
  splitAndSortEvents,
} from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const FILTER_KEYS = ['all', 'workshop', 'conference', 'exhibition', 'field_trip'];
const LOCALE_MAP = { ar: 'ar-DZ', fr: 'fr-FR', en: 'en-GB' };

function EventCard({ ev, isPast, lang, t, user, isApproved }) {
  const d = new Date(ev.event_date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = new Intl.DateTimeFormat(LOCALE_MAP[lang] || 'fr-FR', { month: 'short' })
    .format(d)
    .replace('.', '')
    .toUpperCase();
  const year = d.getFullYear();
  const typeMeta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.workshop;

  return (
    <article
      className={`group flex flex-col gap-5 rounded-3xl border p-5 sm:flex-row sm:items-center sm:p-6 shadow-sm transition-all hover:shadow-lg ${
        isPast
          ? 'border-amber-200/75 bg-gradient-to-r from-white via-white to-amber-50/35 hover:border-amber-300'
          : 'border-slate-200 bg-white hover:border-emerald-300'
      }`}
    >
      {/* Calendar date badge */}
      <div
        className={`flex sm:flex-col items-center justify-center gap-2 sm:gap-0 rounded-2xl px-5 py-3.5 text-center sm:h-24 sm:w-24 shrink-0 ${
          isPast
            ? 'bg-slate-900/90 text-white ring-1 ring-amber-400/35'
            : 'bg-slate-950 text-white ring-1 ring-emerald-400/30'
        }`}
      >
        <span
          className={`text-[11px] font-bold tracking-widest ${
            isPast ? 'text-amber-400' : 'text-emerald-400'
          }`}
        >
          {month}
        </span>
        <span className="text-2xl sm:text-3xl font-extrabold leading-none">{day}</span>
        <span className="text-[11px] font-medium text-slate-400">{year}</span>
      </div>

      {/* Event Details */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {isPast ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              {t.eventsPage.completedBadge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <Clock className="h-3 w-3" />
              {t.eventsPage.upcomingBadge}
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${typeMeta.badgeClass}`}
          >
            {t.eventTypes[ev.event_type] || t.eventTypes.workshop}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 sm:text-xl">{ev.title}</h3>
        <p className="text-sm leading-relaxed text-slate-600">{ev.description}</p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            {formatEventTime(ev.event_date, lang)}
            {ev.end_date ? ` — ${formatEventTime(ev.end_date, lang)}` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-amber-600" />
            {ev.location}
          </span>
        </div>
      </div>

      {/* Action button for upcoming events */}
      {!isPast && (
        <div className="sm:shrink-0">
          {user && isApproved ? (
            <Link
              to="/portal"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.eventsPage.chooseRole}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 transition-colors"
            >
              {t.eventsPage.joinToParticipate}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

export function EventsPage() {
  const { user, isApproved } = useAuth();
  const { lang, t } = useLanguage();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'upcoming' | 'archive'

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('events')
          .select(
            'id, title, description, event_type, event_date, end_date, location, is_internal_registration_open'
          )
          .eq('is_public', true)
          .order('event_date', { ascending: true });

        if (!active) return;

        if (isMissingSchemaError(error)) {
          setEvents(FALLBACK_EVENTS);
        } else if (!error) {
          setEvents(data || []);
        }
      } catch (err) {
        console.error('[3BEE CELL] Error loading events:', err);
        if (active) setEvents(FALLBACK_EVENTS);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const categoryFiltered = useMemo(() => {
    if (typeFilter === 'all') return events;
    return events.filter((ev) => ev.event_type === typeFilter);
  }, [events, typeFilter]);

  const { upcoming: upcomingEvents, archived: archivedEvents } = useMemo(
    () => splitAndSortEvents(categoryFiltered),
    [categoryFiltered]
  );

  const showUpcomingSection = viewMode === 'all' || viewMode === 'upcoming';
  const showArchiveSection = viewMode === 'all' || viewMode === 'archive';

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header + Upcoming / Archive View Switcher */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            {t.eventsPage.badge}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t.eventsPage.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t.eventsPage.subtitle}
          </p>
        </div>

        {/* Clean Segmented Tabs: All | Upcoming Activities | Activities Archive */}
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs self-start lg:self-auto">
          {[
            {
              key: 'all',
              label: t.eventsPage.allTab,
              count: upcomingEvents.length + archivedEvents.length,
            },
            {
              key: 'upcoming',
              label: t.eventsPage.upcomingTab,
              count: upcomingEvents.length,
              icon: Clock,
            },
            {
              key: 'archive',
              label: t.eventsPage.archiveTab,
              count: archivedEvents.length,
              icon: Archive,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = viewMode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setViewMode(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-slate-950 text-amber-400 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-amber-400/20 text-amber-300' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filters */}
      <div className="mt-7 flex flex-wrap gap-2">
        {FILTER_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTypeFilter(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              typeFilter === key
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-300'
            }`}
          >
            {t.eventsPage.filters[key]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          {t.eventsPage.loading}
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {/* SECTION 1: UPCOMING ACTIVITIES (soonest first) */}
          {showUpcomingSection && (
            <section className="space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                      {t.eventsPage.upcomingTab}
                    </h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 border border-emerald-200">
                      {upcomingEvents.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{t.eventsPage.upcomingSubtitle}</p>
                </div>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Calendar className="mx-auto h-9 w-9 text-slate-300" />
                  <h3 className="mt-3 text-sm font-bold text-slate-800">
                    {t.eventsPage.upcomingEmpty}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{t.eventsPage.emptyDesc}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingEvents.map((ev) => (
                    <EventCard
                      key={ev.id}
                      ev={ev}
                      isPast={false}
                      lang={lang}
                      t={t}
                      user={user}
                      isApproved={isApproved}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 2: ACTIVITIES ARCHIVE (most recent first) */}
          {showArchiveSection && (
            <section className="space-y-5">
              <div className="flex items-center gap-3 border-b border-amber-200/80 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-300/70">
                  <Archive className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                      {t.eventsPage.archiveTab}
                    </h2>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 border border-amber-300/80">
                      {archivedEvents.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{t.eventsPage.archiveSubtitle}</p>
                </div>
              </div>

              {archivedEvents.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Archive className="mx-auto h-9 w-9 text-slate-300" />
                  <h3 className="mt-3 text-sm font-bold text-slate-800">
                    {t.eventsPage.archiveEmpty}
                  </h3>
                </div>
              ) : (
                <div className="space-y-4">
                  {archivedEvents.map((ev) => (
                    <EventCard
                      key={ev.id}
                      ev={ev}
                      isPast
                      lang={lang}
                      t={t}
                      user={user}
                      isApproved={isApproved}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
