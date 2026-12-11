import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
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
} from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const FILTER_KEYS = ['all', 'workshop', 'conference', 'exhibition', 'field_trip'];
const LOCALE_MAP = { ar: 'ar-DZ', fr: 'fr-FR', en: 'en-GB' };

export function EventsPage() {
  const { user, isApproved } = useAuth();
  const { lang, t } = useLanguage();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [showPast, setShowPast] = useState(false);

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

  const filteredEvents = useMemo(() => {
    const now = Date.now() - 3 * 60 * 60 * 1000;
    return events.filter((ev) => {
      const evTime = new Date(ev.event_date).getTime();
      if (!showPast && evTime < now) return false;
      if (typeFilter !== 'all' && ev.event_type !== typeFilter) return false;
      return true;
    });
  }, [events, typeFilter, showPast]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPast(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              !showPast
                ? 'bg-slate-900 text-amber-400'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.eventsPage.upcoming}
          </button>
          <button
            type="button"
            onClick={() => setShowPast(true)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              showPast
                ? 'bg-slate-900 text-amber-400'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.eventsPage.allWithArchive}
          </button>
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
      ) : filteredEvents.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">{t.eventsPage.emptyTitle}</h3>
          <p className="mt-1 text-sm text-slate-500">{t.eventsPage.emptyDesc}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {filteredEvents.map((ev) => {
            const d = new Date(ev.event_date);
            const day = String(d.getDate()).padStart(2, '0');
            const month = new Intl.DateTimeFormat(LOCALE_MAP[lang] || 'fr-FR', { month: 'short' })
              .format(d)
              .replace('.', '')
              .toUpperCase();
            const year = d.getFullYear();
            const typeMeta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.workshop;
            const isPast = d.getTime() < Date.now();

            return (
              <article
                key={ev.id}
                className={`group flex flex-col gap-5 rounded-3xl border bg-white p-5 sm:flex-row sm:items-center sm:p-6 shadow-sm transition-all hover:shadow-lg ${
                  isPast
                    ? 'border-slate-200/70 opacity-75'
                    : 'border-slate-200 hover:border-amber-300'
                }`}
              >
                {/* Calendar date pill */}
                <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-0 rounded-2xl bg-slate-950 px-5 py-3.5 text-center text-white sm:h-24 sm:w-24 shrink-0 ring-1 ring-amber-400/20">
                  <span className="text-[11px] font-bold tracking-widest text-amber-400">
                    {month}
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold leading-none">
                    {day}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">{year}</span>
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${typeMeta.badgeClass}`}
                    >
                      {t.eventTypes[ev.event_type] || t.eventTypes.workshop}
                    </span>
                    {isPast && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                        {t.eventsPage.finished}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{ev.title}</h2>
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

                {/* Action */}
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
          })}
        </div>
      )}
    </div>
  );
}
