import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Crown,
  Filter,
  Loader2,
  Search,
  Shield,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { CellIcon } from '../components/CellIcon';
import { KhatamStar, ZelligeBackdrop } from '../components/ZelligePattern';
import { CELL_PUBLIC_COLUMNS, isMissingSchemaError, supabase } from '../lib/supabase';
import {
  ACADEMIC_SUPERVISOR,
  CLUB_SPACES,
  EXECUTIVE_COUNCIL,
  LEADERSHIP_TEAM,
  getLocalizedCellName,
  localizeCell,
} from '../data/clubStructure';
import {
  FALLBACK_CELLS,
  formatShortDate,
  getCellStyle,
  getInitials,
  parseSkillsList,
} from '../data/fallbackData';
import { useLanguage } from '../context/LanguageContext';

export function CellsTeamPage() {
  const { lang, t } = useLanguage();

  const [cells, setCells] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCellId, setSelectedCellId] = useState('all');

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      try {
        const [cellsRes, membersRes] = await Promise.all([
          supabase
            .from('cells')
            .select(CELL_PUBLIC_COLUMNS)
            .order('display_order', { ascending: true }),
          supabase.rpc('get_public_members'),
        ]);

        if (!active) return;

        if (isMissingSchemaError(cellsRes.error)) {
          setCells(FALLBACK_CELLS);
          setMembers([]);
        } else {
          setCells(cellsRes.data?.length >= 6 ? cellsRes.data : FALLBACK_CELLS);
          setMembers(membersRes.data && !membersRes.error ? membersRes.data : []);
        }
      } catch (err) {
        console.error('[3BEE CELL] Error loading cells/members:', err);
        if (active) setCells(FALLBACK_CELLS);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const localizedCells = useMemo(
    () => cells.map((c) => localizeCell(c, lang)),
    [cells, lang]
  );

  const memberCountByCell = useMemo(() => {
    const counts = {};
    for (const m of members) {
      if (m.cell_id) {
        counts[m.cell_id] = (counts[m.cell_id] || 0) + 1;
      }
      if (m.secondary_cell_id && m.secondary_cell_id !== m.cell_id) {
        counts[m.secondary_cell_id] = (counts[m.secondary_cell_id] || 0) + 1;
      }
    }
    return counts;
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (
        selectedCellId !== 'all' &&
        m.cell_id !== selectedCellId &&
        m.secondary_cell_id !== selectedCellId
      ) {
        return false;
      }
      if (!q) return true;
      const cellLabel = getLocalizedCellName(m.cell_slug, m.cell_name, lang).toLowerCase();
      const secondaryCellLabel = m.secondary_cell_id
        ? getLocalizedCellName(m.secondary_cell_slug, m.secondary_cell_name, lang).toLowerCase()
        : '';
      return (
        m.full_name?.toLowerCase().includes(q) ||
        m.member_code?.toLowerCase().includes(q) ||
        m.specialty?.toLowerCase().includes(q) ||
        m.academic_year?.toLowerCase().includes(q) ||
        m.skills?.toLowerCase().includes(q) ||
        m.club_role?.toLowerCase().includes(q) ||
        cellLabel.includes(q) ||
        secondaryCellLabel.includes(q)
      );
    });
  }, [members, searchQuery, selectedCellId, lang]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-800">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          {t.cellsPage.badge}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t.cellsPage.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.cellsPage.subtitle}
        </p>
      </div>

      {/* ================================================================= */}
      {/* 1. LEADERSHIP (القيادة)                                           */}
      {/* ================================================================= */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 ring-1 ring-amber-400/40">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {t.cellsPage.leadershipBadge}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.cellsPage.leadershipTitle}
            </h2>
          </div>
        </div>

        {/* Academic Supervisor Spotlight Card */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-[#071a17] bg-gradient-to-br from-[#071a17] via-[#0c2620] to-[#0a191c] p-6 sm:p-7 text-white shadow-xl shadow-slate-950/25">
          {/* Warm Honey-Gold top accent bar & subtle ambient glow */}
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 inset-x-12 h-36 rounded-full bg-amber-400/12 blur-3xl"
          />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start sm:items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/45 shadow-lg shadow-amber-500/10">
                <CellIcon name={ACADEMIC_SUPERVISOR.icon} className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 text-[11px] font-bold text-amber-300">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {ACADEMIC_SUPERVISOR.badge[lang]}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    {ACADEMIC_SUPERVISOR.role[lang]}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {ACADEMIC_SUPERVISOR.fullLabel[lang]}
                </h3>
                {lang !== 'ar' && (
                  <p className="text-xs font-semibold text-emerald-400">
                    {ACADEMIC_SUPERVISOR.arabicName}
                  </p>
                )}
              </div>
            </div>
          </div>
          <p className="relative mt-4 max-w-4xl text-sm leading-relaxed text-slate-300">
            {ACADEMIC_SUPERVISOR.missions[lang]}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {LEADERSHIP_TEAM.map((leader, idx) => (
            <div
              key={leader.id}
              className="relative overflow-hidden rounded-3xl border border-amber-300/60 bg-slate-950 p-6 sm:p-7 text-white shadow-xl bio-dark-grid"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${
                  idx === 0
                    ? 'from-amber-400 via-yellow-300 to-emerald-400'
                    : 'from-emerald-400 via-teal-400 to-amber-400'
                }`}
              />
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40">
                    <CellIcon name={leader.icon} className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="inline-flex items-center rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
                      {leader.role[lang]}
                    </span>
                    <h3 className="mt-1.5 text-xl font-extrabold text-white">
                      {leader.name[lang]}
                    </h3>
                    {lang !== 'ar' && (
                      <p className="text-xs font-semibold text-emerald-300/90">
                        {leader.arabicName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {leader.missions[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. EXECUTIVE COUNCIL (المجلس التنفيذي - Conseil exécutif)         */}
      {/* ================================================================= */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-400/30">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {t.cellsPage.councilBadge}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.cellsPage.councilTitle}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {EXECUTIVE_COUNCIL.map((officer) => (
            <div
              key={officer.id}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-amber-50 group-hover:text-amber-700 transition-colors">
                    <CellIcon name={officer.icon} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-amber-700">
                      {officer.role[lang]}
                    </p>
                    <h3 className="truncate text-sm font-extrabold text-slate-900">
                      {officer.name[lang]}
                    </h3>
                    {lang !== 'ar' && (
                      <p className="truncate text-[11px] text-slate-400">
                        {officer.arabicName}
                      </p>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {officer.missions[lang]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. THE 6 OFFICIAL CELLS (الخلايا الست)                           */}
      {/* ================================================================= */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {t.cellsPage.cellsBadge}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.cellsPage.cellsTitle}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {localizedCells.map((cell) => {
            const style = getCellStyle(cell.accent_color);
            const count = memberCountByCell[cell.id] || 0;
            return (
              <div
                key={cell.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:border-amber-300 hover:shadow-xl hover:shadow-emerald-900/5 transition-all"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${style.bar}`}
                />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${style.iconBg}`}
                      >
                        <CellIcon name={cell.icon} className="h-5 w-5" />
                      </div>
                      <span className="text-2xl" aria-hidden="true">
                        {cell.emoji}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${style.badge}`}
                    >
                      <Users className="h-3 w-3" />
                      {count}{' '}
                      {count === 1 ? t.cellsPage.activeMember : t.cellsPage.activeMembers}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                    {cell.localizedName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">{t.cellsPage.missionsLabel} :</strong>{' '}
                    {cell.localizedShort}
                  </p>

                  {/* Cell officers list */}
                  {cell.officers?.length > 0 && (
                    <div className="mt-4 space-y-1.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs">
                      {cell.officers.map((off, idx) => (
                        <div
                          key={`${cell.id}-off-${idx}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="font-semibold text-slate-500">{off.title}</span>
                          <span className="font-bold text-slate-900">{off.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <Link
                    to={`/register?cell=${encodeURIComponent(cell.slug)}`}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                  >
                    {t.cellsPage.applyBtn}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3.5 CLUB SPACES (فضاءات النادي) — Separate from the 6 core cells */}
      {/* ================================================================= */}
      <section className="space-y-6">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#05241e] text-amber-300 ring-1 ring-amber-400/50 shadow-md">
            <KhatamStar className="h-6 w-6" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {t.cellsPage.spacesBadge}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.cellsPage.spacesTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {t.cellsPage.spacesSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CLUB_SPACES.map((space) => (
            <article
              key={space.id}
              className={`relative overflow-hidden rounded-[2rem] border border-amber-400/50 bg-[#05241e] bg-gradient-to-br from-[#05241e] via-[#09352c] to-[#061c18] p-7 sm:p-8 text-white shadow-2xl shadow-emerald-950/25 ${
                CLUB_SPACES.length === 1 ? 'lg:col-span-2' : ''
              }`}
            >
              {/* Top warm gold ornate strip */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400" />

              {/* Inline SVG Algerian Zellige / Moorish 8-point Khatam tiling pattern */}
              <ZelligeBackdrop
                className="opacity-15"
                goldColor="#facc15"
                emeraldColor="#34d399"
                tileSize={64}
              />

              {/* Subtle inner geometric gold frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[1.4rem] ring-1 ring-amber-300/25"
              />

              {/* Subtle warm ambient glow & Khatam watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -end-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute end-6 top-1/2 -translate-y-1/2 text-amber-300/[0.08] hidden sm:block"
              >
                <KhatamStar className="h-44 w-44" strokeWidth={1.2} />
              </div>

              <div className="relative space-y-5">
                {/* Header badges & 8-point star motif */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/45 bg-amber-400/15 text-amber-300 shadow-lg shadow-black/20">
                      <KhatamStar className="h-7 w-7" strokeWidth={1.9} />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-bold text-emerald-200">
                        <span>۞</span>
                        {space.categoryBadge[lang]}
                      </span>
                      <h3 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        {space.name[lang]}
                        {lang !== 'ar' && (
                          <span className="ms-2.5 text-lg font-bold text-amber-300/95">
                            {space.arabicTitle}
                          </span>
                        )}
                      </h3>
                    </div>
                  </div>

                  {/* Slogan pill */}
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/45 bg-black/25 px-4 py-2 text-xs sm:text-sm font-extrabold text-amber-300 backdrop-blur-sm">
                    <span aria-hidden="true">۞</span>
                    <span>« {space.slogan[lang]} »</span>
                  </div>
                </div>

                {/* Concise 1-line description */}
                <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-emerald-50/90">
                  {space.description[lang]}
                </p>

                {/* Space Head Box */}
                <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl border border-amber-400/35 bg-black/25 px-4 py-3 backdrop-blur-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-sm font-extrabold text-amber-300 ring-1 ring-amber-400/40">
                    {getInitials(space.head.name[lang])}
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                      {space.head.role[lang]}
                    </p>
                    <p className="text-sm font-extrabold text-white">
                      {space.head.name[lang]}
                      {lang !== 'ar' && (
                        <span className="ms-2 text-xs font-semibold text-emerald-300">
                          ({space.head.arabicName})
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. APPROVED MEMBERS DIRECTORY                                     */}
      {/* ================================================================= */}
      <section>
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t.cellsPage.directoryTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.cellsPage.directorySub} ({filteredMembers.length} {t.cellsPage.displayed}).
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.cellsPage.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-10 pe-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Cell filter pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 me-1">
            <Filter className="h-3.5 w-3.5" />
            {t.cellsPage.filterCell}
          </span>
          <button
            type="button"
            onClick={() => setSelectedCellId('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCellId === 'all'
                ? 'bg-slate-900 text-amber-400'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
            }`}
          >
            {t.cellsPage.allCells} ({members.length})
          </button>
          {localizedCells.map((cell) => (
            <button
              key={cell.id}
              type="button"
              onClick={() => setSelectedCellId(cell.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCellId === cell.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
              }`}
            >
              {cell.emoji} {cell.localizedName} ({memberCountByCell[cell.id] || 0})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            {t.cellsPage.loadingDir}
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">
              {members.length === 0
                ? t.cellsPage.emptyDirTitle
                : t.cellsPage.emptySearchTitle}
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              {members.length === 0
                ? t.cellsPage.emptyDirDesc
                : t.cellsPage.emptySearchDesc}
            </p>
            {members.length === 0 && (
              <Link
                to="/register"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                {t.cellsPage.submitMembership}
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => {
              const cellStyle = getCellStyle(member.cell_color);
              const cellName = getLocalizedCellName(member.cell_slug, member.cell_name, lang);
              const hasSecondary = Boolean(member.secondary_cell_id);
              const secondaryStyle = getCellStyle(member.secondary_cell_color);
              const secondaryName = hasSecondary
                ? getLocalizedCellName(member.secondary_cell_slug, member.secondary_cell_name, lang)
                : null;
              const skills = parseSkillsList(member.skills);

              return (
                <div
                  key={member.id}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-amber-300 hover:shadow-md transition-all"
                >
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.full_name}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-emerald-500/20"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-base font-extrabold text-amber-400 ring-2 ring-emerald-500/20">
                      {getInitials(member.full_name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {member.full_name}
                      </h3>
                      <BadgeCheck
                        className="h-4 w-4 shrink-0 text-emerald-500"
                        title={t.cellsPage.verifiedTooltip}
                      />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {[member.academic_year, member.specialty].filter(Boolean).join(' • ') ||
                        t.cellsPage.studentFallback}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cellStyle.badge}`}
                      >
                        {cellName}
                      </span>
                      {secondaryName && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${secondaryStyle.badge}`}
                        >
                          {secondaryName}
                        </span>
                      )}
                      <Link
                        to={`/verify/${encodeURIComponent(member.member_code)}`}
                        className="font-mono text-[11px] font-semibold text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        {member.member_code}
                      </Link>
                    </div>
                    {skills.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {skills.slice(0, 3).map((sk) => (
                          <span
                            key={sk}
                            className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200/70"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-[11px] text-slate-400">
                      {t.cellsPage.memberSince} {formatShortDate(member.joined_at, lang)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
