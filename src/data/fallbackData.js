import { OFFICIAL_CELLS } from './clubStructure';

/**
 * Cellules de secours (les 6 cellules officielles 3BEE CELL) utilisées uniquement
 * avant exécution des scripts SQL Supabase.
 */
export const FALLBACK_CELLS = OFFICIAL_CELLS.map((c) => ({
  id: c.id,
  slug: c.slug,
  name: c.name.fr,
  short_description: c.short_description.fr,
  mission: c.mission.fr,
  icon: c.icon,
  accent_color: c.accent_color,
  lead_name: c.officers[0]?.name.ar || '',
  display_order: c.display_order,
}));

const daysFromNow = (days, hours = 14) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
};

export const FALLBACK_EVENTS = [
  {
    id: 'demo-ev-1',
    title: 'Atelier Scientifique & Formation : Techniques de Laboratoire & Recherche',
    description:
      'Séance pratique organisée par la Cellule scientifique et la Cellule formation pour initier les membres aux méthodologies de recherche et de laboratoire.',
    event_type: 'workshop',
    event_date: daysFromNow(7, 14),
    end_date: daysFromNow(7, 17),
    location: 'Université Tahri Mohamed — Béchar',
    is_public: true,
    is_internal_registration_open: true,
  },
  {
    id: 'demo-ev-2',
    title: 'Journée d’Étude : Bio-Écologie & Écosystèmes Sahariens',
    description:
      'Conférence thématique dédiée à la biodiversité saharienne, à la préservation des écosystèmes locaux et aux initiatives écologiques étudiantes.',
    event_type: 'conference',
    event_date: daysFromNow(14, 10),
    end_date: daysFromNow(14, 13),
    location: 'Amphithéâtre Central — Campus Universitaire de Béchar',
    is_public: true,
    is_internal_registration_open: true,
  },
  {
    id: 'demo-ev-3',
    title: 'Exposition & Portes Ouvertes 3BEE CELL',
    description:
      'Présentation des 6 cellules officielles du club, stands scientifiques interactifs, découverte des projets et accueil des nouveaux étudiants.',
    event_type: 'exhibition',
    event_date: daysFromNow(22, 9),
    end_date: daysFromNow(22, 16),
    location: 'Hall Principal — Faculté SNV, Béchar',
    is_public: true,
    is_internal_registration_open: true,
  },
  {
    id: 'demo-ev-4',
    title: 'Sortie Écologique & Étude de Terrain',
    description:
      'Sortie scientifique organisée par la Cellule environnement et terrain pour observer la flore locale et mener une campagne de sensibilisation.',
    event_type: 'field_trip',
    event_date: daysFromNow(30, 8),
    end_date: daysFromNow(30, 16),
    location: 'Départ devant le Portail Universitaire — Béchar',
    is_public: true,
    is_internal_registration_open: true,
  },
  {
    id: 'demo-ev-past-1',
    title: 'Campagne de Reboisement & Sensibilisation Écologique',
    description:
      'Initiative environnementale menée sur le campus universitaire de Béchar par les membres de 3BEE CELL avec plantation d’arbres adaptés au climat local.',
    event_type: 'field_trip',
    event_date: daysFromNow(-18, 9),
    end_date: daysFromNow(-18, 14),
    location: 'Campus Universitaire — Université Tahri Mohamed, Béchar',
    is_public: true,
    is_internal_registration_open: false,
  },
  {
    id: 'demo-ev-past-2',
    title: 'Formation d’Intégration & Atelier Méthodologie Scientifique',
    description:
      'Journée d’accueil des nouveaux membres : présentation des 6 cellules, atelier prise de parole et bases de la rédaction scientifique.',
    event_type: 'workshop',
    event_date: daysFromNow(-42, 13),
    end_date: daysFromNow(-42, 17),
    location: 'Salle de Conférences SNV — Béchar',
    is_public: true,
    is_internal_registration_open: false,
  },
];

export const EVENT_TYPE_META = {
  workshop: {
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  conference: {
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  exhibition: {
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  field_trip: {
    badgeClass: 'bg-lime-50 text-lime-800 border-lime-200',
    dotClass: 'bg-lime-600',
  },
  internal: {
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-500',
  },
};

export const CELL_COLOR_STYLES = {
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-500/12 text-emerald-600',
    ring: 'ring-emerald-500/20',
    bar: 'from-emerald-500 to-teal-500',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-500/15 text-amber-700',
    ring: 'ring-amber-500/25',
    bar: 'from-amber-500 to-yellow-500',
  },
  teal: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    iconBg: 'bg-teal-500/12 text-teal-600',
    ring: 'ring-teal-500/20',
    bar: 'from-teal-500 to-cyan-500',
  },
  cyan: {
    badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    iconBg: 'bg-cyan-500/12 text-cyan-600',
    ring: 'ring-cyan-500/20',
    bar: 'from-cyan-500 to-sky-500',
  },
  lime: {
    badge: 'bg-lime-50 text-lime-800 border-lime-200',
    iconBg: 'bg-lime-500/15 text-lime-700',
    ring: 'ring-lime-500/20',
    bar: 'from-lime-500 to-emerald-500',
  },
};

export function getCellStyle(color) {
  return CELL_COLOR_STYLES[color] || CELL_COLOR_STYLES.emerald;
}

export function getInitials(fullName = '') {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '3B';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function parseSkillsList(skillsText = '') {
  if (!skillsText) return [];
  return skillsText
    .split(/[,،;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const LOCALE_MAP = {
  ar: 'ar-DZ',
  fr: 'fr-FR',
  en: 'en-GB',
};

export function formatEventDate(isoString, lang = 'fr') {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang] || 'fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatEventTime(isoString, lang = 'fr') {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang] || 'fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(isoString, lang = 'fr') {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang] || 'fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Retourne true si l'événement est strictement antérieur à aujourd'hui (00:00 heure locale).
 * Les événements d'aujourd'hui ou futurs sont considérés "À venir / Upcoming".
 */
export function isPastEvent(eventOrIso) {
  const iso = typeof eventOrIso === 'string' ? eventOrIso : eventOrIso?.event_date;
  if (!iso) return false;
  const evDate = new Date(iso);
  if (Number.isNaN(evDate.getTime())) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return evDate.getTime() < startOfToday.getTime();
}

/**
 * Sépare une liste d'événements en :
 * - upcoming : triés du plus proche au plus lointain (soonest first)
 * - archived : triés du plus récent au plus ancien (most recent first)
 */
export function splitAndSortEvents(eventsList = []) {
  const upcoming = [];
  const archived = [];
  for (const ev of eventsList) {
    if (isPastEvent(ev)) {
      archived.push(ev);
    } else {
      upcoming.push(ev);
    }
  }
  upcoming.sort((a, b) => new Date(a.event_date) - new Date(b.event_date));
  archived.sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
  return { upcoming, archived };
}
