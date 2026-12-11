import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Award,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Instagram,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { CELL_PUBLIC_COLUMNS, supabase } from '../lib/supabase';
import {
  CLUB_ROLE_PRESETS,
  getLocalizedCellName,
  localizeCell,
  resolveOfficialClubRole,
} from '../data/clubStructure';
import { getVipTechProfile } from '../utils/vipTechCard';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/Toast';
import {
  ActivityLevelBadge,
  AttendanceBadge,
  MemberStatusBadge,
} from '../components/StatusBadge';
import {
  EVENT_TYPE_META,
  formatEventDate,
  formatEventTime,
  formatShortDate,
  getInitials,
  isPastEvent,
  parseSkillsList,
  splitAndSortEvents,
} from '../data/fallbackData';

const EMPTY_ROLE = { title: '', description: '', slots_total: 3 };

function computeActivityLevel(member, stats) {
  if (member.status === 'suspended') return 'suspended';
  if (stats.noShow >= 2 || (stats.noShow >= 1 && stats.present === 0)) return 'warning';
  if (stats.present >= 1 || stats.registered >= 1) return 'active';
  return 'sleeping';
}

export function AdminPage() {
  const { profile: adminProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [profiles, setProfiles] = useState([]);
  const [cells, setCells] = useState([]);
  const [adminCells, setAdminCells] = useState([]);
  const [events, setEvents] = useState([]);
  const [participations, setParticipations] = useState([]);

  const [applicantCells, setApplicantCells] = useState({});
  const [applicantSecondaryCells, setApplicantSecondaryCells] = useState({});
  const [applicantRoles, setApplicantRoles] = useState({});

  const [memberSearch, setMemberSearch] = useState('');
  const [activityFilter, setActivityFilter] = useState('all');
  const [selectedRollCallEventId, setSelectedRollCallEventId] = useState('');
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [editMemberTarget, setEditMemberTarget] = useState(null);
  const [editMemberDraft, setEditMemberDraft] = useState({
    cell_id: '',
    secondary_cell_id: '',
    club_role: '',
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    event_type: 'workshop',
    event_date: '',
    end_date: '',
    location: '',
    is_public: true,
    is_internal_registration_open: true,
  });
  const [draftRoles, setDraftRoles] = useState([
    { title: 'Organisation & Accueil / التنظيم والاستقبال', description: '', slots_total: 3 },
  ]);
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventTimeFilter, setEventTimeFilter] = useState('all'); // 'all' | 'upcoming' | 'archived'

  const [groupDrafts, setGroupDrafts] = useState({});
  const [savingGroupId, setSavingGroupId] = useState(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [profilesResInit, cellsRes, adminCellsRes, eventsRes, partsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select(
            `*, cell:cells!profiles_cell_id_fkey(${CELL_PUBLIC_COLUMNS}), secondary_cell:cells!profiles_secondary_cell_id_fkey(${CELL_PUBLIC_COLUMNS})`
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('cells')
          .select(CELL_PUBLIC_COLUMNS)
          .order('display_order', { ascending: true }),
        supabase.rpc('get_admin_cells'),
        supabase
          .from('events')
          .select('*, event_roles(id, title, description, slots_total)')
          .order('event_date', { ascending: false }),
        supabase
          .from('event_participations')
          .select(
            '*, member:profiles!event_participations_user_id_fkey(id, full_name, member_code, avatar_url, status), role:event_roles(id, title)'
          )
          .order('committed_at', { ascending: false }),
      ]);

      let profilesRes = profilesResInit;
      if (
        profilesRes.error &&
        (profilesRes.error.message?.includes('secondary_cell') ||
          profilesRes.error.code === 'PGRST200')
      ) {
        profilesRes = await supabase
          .from('profiles')
          .select(`*, cell:cells!profiles_cell_id_fkey(${CELL_PUBLIC_COLUMNS})`)
          .order('created_at', { ascending: false });
      }

      if (profilesRes.error) throw profilesRes.error;
      if (eventsRes.error) throw eventsRes.error;
      if (partsRes.error) throw partsRes.error;

      const loadedProfiles = profilesRes.data || [];
      const loadedEvents = eventsRes.data || [];

      setProfiles(loadedProfiles);
      setCells(cellsRes.data || []);
      setEvents(loadedEvents);
      setParticipations(partsRes.data || []);

      if (adminCellsRes.data && !adminCellsRes.error) {
        setAdminCells(adminCellsRes.data);
        const drafts = {};
        for (const c of adminCellsRes.data) {
          drafts[c.id] = c.whatsapp_link || '';
        }
        setGroupDrafts(drafts);
      }

      if (loadedEvents.length > 0) {
        setSelectedRollCallEventId((prev) =>
          prev && loadedEvents.some((ev) => ev.id === prev) ? prev : loadedEvents[0].id
        );
      } else {
        setSelectedRollCallEventId('');
      }
    } catch (err) {
      console.error('[3BEE CELL] Admin load error:', err);
      showToast({
        type: 'error',
        title: 'Error',
        description: err?.message,
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const localizedCells = useMemo(
    () => cells.map((c) => localizeCell(c, lang)),
    [cells, lang]
  );

  const pendingApplicants = useMemo(
    () => profiles.filter((p) => p.status === 'pending'),
    [profiles]
  );

  const rejectedApplicants = useMemo(
    () => profiles.filter((p) => p.status === 'rejected'),
    [profiles]
  );

  const statsByMemberId = useMemo(() => {
    const map = {};
    for (const p of participations) {
      if (!map[p.user_id]) {
        map[p.user_id] = { total: 0, present: 0, absent: 0, noShow: 0, registered: 0 };
      }
      map[p.user_id].total += 1;
      if (p.attendance_status === 'present') map[p.user_id].present += 1;
      else if (p.attendance_status === 'absent') map[p.user_id].absent += 1;
      else if (p.attendance_status === 'no_show') map[p.user_id].noShow += 1;
      else map[p.user_id].registered += 1;
    }
    return map;
  }, [participations]);

  const managedMembers = useMemo(() => {
    return profiles
      .filter((p) => p.status === 'approved' || p.status === 'suspended')
      .map((member) => {
        const stats = statsByMemberId[member.id] || {
          total: 0,
          present: 0,
          absent: 0,
          noShow: 0,
          registered: 0,
        };
        const activityLevel = computeActivityLevel(member, stats);
        return { ...member, stats, activityLevel };
      });
  }, [profiles, statsByMemberId]);

  const filteredManagedMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return managedMembers.filter((m) => {
      if (activityFilter !== 'all' && m.activityLevel !== activityFilter) return false;
      if (!q) return true;
      const cellLabel = getLocalizedCellName(m.cell?.slug, m.cell?.name, lang).toLowerCase();
      const secondaryCellLabel = m.secondary_cell_id
        ? getLocalizedCellName(m.secondary_cell?.slug, m.secondary_cell?.name, lang).toLowerCase()
        : '';
      const roleLabel = resolveOfficialClubRole(m, lang).label.toLowerCase();
      return (
        m.full_name?.toLowerCase().includes(q) ||
        m.member_code?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.skills?.toLowerCase().includes(q) ||
        m.club_role?.toLowerCase().includes(q) ||
        roleLabel.includes(q) ||
        cellLabel.includes(q) ||
        secondaryCellLabel.includes(q)
      );
    });
  }, [managedMembers, memberSearch, activityFilter, lang]);

  const kpis = useMemo(() => {
    const activeCount = managedMembers.filter((m) => m.activityLevel === 'active').length;
    const sleepingCount = managedMembers.filter((m) => m.activityLevel === 'sleeping').length;
    const suspendedCount = managedMembers.filter((m) => m.status === 'suspended').length;
    return {
      pending: pendingApplicants.length,
      active: activeCount,
      sleeping: sleepingCount,
      suspended: suspendedCount,
      eventsCount: events.length,
    };
  }, [managedMembers, pendingApplicants.length, events.length]);

  const rollCallRows = useMemo(
    () => participations.filter((p) => p.event_id === selectedRollCallEventId),
    [participations, selectedRollCallEventId]
  );

  const { upcoming: upcomingAdminEvents, archived: archivedAdminEvents } = useMemo(
    () => splitAndSortEvents(events),
    [events]
  );

  const filteredAdminEvents = useMemo(() => {
    if (eventTimeFilter === 'upcoming') return upcomingAdminEvents;
    if (eventTimeFilter === 'archived') return archivedAdminEvents;
    return [...upcomingAdminEvents, ...archivedAdminEvents];
  }, [eventTimeFilter, upcomingAdminEvents, archivedAdminEvents]);

  const draftDateIsPast = useMemo(
    () => (eventForm.event_date ? isPastEvent(eventForm.event_date) : false),
    [eventForm.event_date]
  );

  // Tab 1 actions
  const handleApproveApplicant = async (applicant) => {
    setBusyId(applicant.id);
    try {
      const assignedCellId = applicantCells[applicant.id] ?? applicant.cell_id ?? null;
      const rawSecondary =
        applicantSecondaryCells[applicant.id] !== undefined
          ? applicantSecondaryCells[applicant.id]
          : applicant.secondary_cell_id ?? '';
      const assignedSecondaryId =
        rawSecondary && rawSecondary !== assignedCellId ? rawSecondary : null;
      const assignedRole =
        (applicantRoles[applicant.id] !== undefined
          ? applicantRoles[applicant.id]
          : applicant.club_role ?? ''
        ).trim() || null;

      const fullPayload = {
        status: 'approved',
        cell_id: assignedCellId,
        secondary_cell_id: assignedSecondaryId,
        club_role: assignedRole,
        approved_at: new Date().toISOString(),
        suspended_at: null,
        rejection_reason: null,
      };

      let { error } = await supabase
        .from('profiles')
        .update(fullPayload)
        .eq('id', applicant.id);

      // Graceful fallback if v3 columns haven't been added yet
      if (
        error &&
        (error.message?.includes('secondary_cell_id') || error.message?.includes('club_role'))
      ) {
        const { secondary_cell_id: _s, club_role: _r, ...basePayload } = fullPayload;
        const retryRes = await supabase
          .from('profiles')
          .update(basePayload)
          .eq('id', applicant.id);
        error = retryRes.error;
      }

      if (error) throw error;

      showToast({
        type: 'success',
        title: `${applicant.full_name} — ${t.badges.approved}`,
      });
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const openEditMemberModal = (member) => {
    setEditMemberTarget(member);
    setEditMemberDraft({
      cell_id: member.cell_id || '',
      secondary_cell_id: member.secondary_cell_id || '',
      club_role: member.club_role || '',
    });
  };

  const handleSaveMemberEdits = async () => {
    if (!editMemberTarget) return;
    setBusyId(editMemberTarget.id);
    try {
      const primaryId = editMemberDraft.cell_id || null;
      const secondaryId =
        editMemberDraft.secondary_cell_id &&
        editMemberDraft.secondary_cell_id !== primaryId
          ? editMemberDraft.secondary_cell_id
          : null;
      const clubRole = editMemberDraft.club_role.trim() || null;

      const { error } = await supabase
        .from('profiles')
        .update({
          cell_id: primaryId,
          secondary_cell_id: secondaryId,
          club_role: clubRole,
        })
        .eq('id', editMemberTarget.id);

      if (error) throw error;

      showToast({
        type: 'success',
        title: `${editMemberTarget.full_name} — ${t.admin.saveMemberBtn}`,
      });
      setEditMemberTarget(null);
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectApplicant = async (applicant) => {
    setBusyId(applicant.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'rejected' })
        .eq('id', applicant.id);

      if (error) throw error;

      showToast({
        type: 'info',
        title: `${applicant.full_name} — ${t.badges.rejected}`,
      });
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  // Tab 2 actions
  const handleMarkAttendance = async (participationId, nextStatus) => {
    setBusyId(participationId);
    try {
      const { error } = await supabase
        .from('event_participations')
        .update({
          attendance_status: nextStatus,
          marked_by: adminProfile?.id || null,
          marked_at: new Date().toISOString(),
        })
        .eq('id', participationId);

      if (error) throw error;

      setParticipations((prev) =>
        prev.map((row) =>
          row.id === participationId ? { ...row, attendance_status: nextStatus } : row
        )
      );
      showToast({ type: 'success', title: t.badges[nextStatus] || nextStatus });
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmSuspend = async () => {
    if (!suspendTarget) return;
    setBusyId(suspendTarget.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          status: 'suspended',
          suspended_at: new Date().toISOString(),
        })
        .eq('id', suspendTarget.id);

      if (error) throw error;

      showToast({
        type: 'warning',
        title: `${suspendTarget.full_name} — ${t.badges.suspended}`,
      });
      setSuspendTarget(null);
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleReactivateMember = async (member) => {
    setBusyId(member.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'approved', suspended_at: null })
        .eq('id', member.id);

      if (error) throw error;

      showToast({
        type: 'success',
        title: `${member.full_name} — ${t.badges.approved}`,
      });
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  // Tab 3 actions
  const handleAddDraftRole = () => {
    setDraftRoles((prev) => [...prev, { ...EMPTY_ROLE }]);
  };

  const handleUpdateDraftRole = (idx, field, value) => {
    setDraftRoles((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r))
    );
  };

  const handleRemoveDraftRole = (idx) => {
    setDraftRoles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (creatingEvent) return;
    if (!eventForm.title.trim() || !eventForm.event_date || !eventForm.location.trim()) {
      return;
    }

    setCreatingEvent(true);
    try {
      const { data: createdEvent, error: evError } = await supabase
        .from('events')
        .insert({
          title: eventForm.title.trim(),
          description: eventForm.description.trim() || '3BEE CELL Event',
          event_type: eventForm.event_type,
          event_date: new Date(eventForm.event_date).toISOString(),
          end_date: eventForm.end_date ? new Date(eventForm.end_date).toISOString() : null,
          location: eventForm.location.trim(),
          is_public: eventForm.is_public,
          is_internal_registration_open: eventForm.is_internal_registration_open,
          created_by: adminProfile?.id || null,
        })
        .select()
        .single();

      if (evError) throw evError;

      const cleanRoles = draftRoles
        .map((r) => ({
          event_id: createdEvent.id,
          title: r.title.trim(),
          description: r.description.trim() || null,
          slots_total: Math.max(1, parseInt(r.slots_total, 10) || 1),
        }))
        .filter((r) => r.title.length > 0);

      if (cleanRoles.length > 0) {
        const { error: rolesError } = await supabase.from('event_roles').insert(cleanRoles);
        if (rolesError) throw rolesError;
      }

      setEventForm({
        title: '',
        description: '',
        event_type: 'workshop',
        event_date: '',
        end_date: '',
        location: '',
        is_public: true,
        is_internal_registration_open: true,
      });
      setDraftRoles([{ ...EMPTY_ROLE }]);

      showToast({ type: 'success', title: createdEvent.title });
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleToggleEventRegistration = async (ev) => {
    setBusyId(ev.id);
    try {
      const { error } = await supabase
        .from('events')
        .update({ is_internal_registration_open: !ev.is_internal_registration_open })
        .eq('id', ev.id);

      if (error) throw error;
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteEvent = async (ev) => {
    const ok = window.confirm(`${ev.title} ?`);
    if (!ok) return;

    setBusyId(ev.id);
    try {
      const { error } = await supabase.from('events').delete().eq('id', ev.id);
      if (error) throw error;
      await loadAllAdminData();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveGroupLink = async (cellId) => {
    setSavingGroupId(cellId);
    try {
      const { error } = await supabase.rpc('update_cell_whatsapp', {
        p_cell_id: cellId,
        p_whatsapp_link: groupDrafts[cellId] || '',
      });
      if (error) throw error;
      showToast({ type: 'success', title: t.admin.saveBtn });
    } catch (err) {
      showToast({ type: 'error', title: 'Error', description: err?.message });
    } finally {
      setSavingGroupId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
            {t.admin.badge}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.admin.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={loadAllAdminData}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          {t.admin.refresh}
        </button>
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4">
          <p className="text-xs font-semibold text-amber-800">{t.admin.kpiPending}</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">{kpis.pending}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold text-emerald-800">{t.admin.kpiActive}</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-900">{kpis.active}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {t.admin.kpiSleepingSuspended}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {kpis.sleeping}{' '}
            <span className="text-sm font-bold text-rose-600">/ {kpis.suspended}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">{t.admin.kpiEvents}</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{kpis.eventsCount}</p>
        </div>
      </div>

      {/* 3 Tabs */}
      <div className="mt-7 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'pending',
            label: t.admin.tabPending,
            icon: UserCheck,
            badge: pendingApplicants.length,
          },
          {
            id: 'discipline',
            label: t.admin.tabDiscipline,
            icon: ClipboardCheck,
            badge: managedMembers.length,
          },
          {
            id: 'events',
            label: t.admin.tabEvents,
            icon: CalendarPlus,
            badge: events.length,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                active
                  ? 'bg-slate-950 text-white shadow-md shadow-slate-900/15'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-300'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
              {tab.label}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  active
                    ? 'bg-amber-400/20 text-amber-300'
                    : tab.id === 'pending' && tab.badge > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          {t.admin.loading}
        </div>
      ) : (
        <div className="mt-7">
          {/* ================================================================= */}
          {/* TAB 1: DEMANDES D'ADHÉSION (avec compétences / مهاراتك)          */}
          {/* ================================================================= */}
          {activeTab === 'pending' && (
            <div className="space-y-6">
              {pendingApplicants.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h2 className="mt-3 text-base font-bold text-slate-900">
                    {t.admin.noPendingTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{t.admin.noPendingDesc}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {pendingApplicants.map((applicant) => {
                    const selectedCell =
                      applicantCells[applicant.id] ?? applicant.cell_id ?? '';
                    const selectedSecondaryCell =
                      applicantSecondaryCells[applicant.id] !== undefined
                        ? applicantSecondaryCells[applicant.id]
                        : applicant.secondary_cell_id ?? '';
                    const selectedRole =
                      applicantRoles[applicant.id] !== undefined
                        ? applicantRoles[applicant.id]
                        : applicant.club_role ?? '';
                    const isBusy = busyId === applicant.id;
                    const skills = parseSkillsList(applicant.skills);
                    const hasTwoCells = Boolean(
                      selectedSecondaryCell && selectedSecondaryCell !== selectedCell
                    );
                    const autoRolePreview = resolveOfficialClubRole(
                      { ...applicant, club_role: selectedRole },
                      lang
                    );

                    return (
                      <div
                        key={applicant.id}
                        className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm"
                      >
                        <div className="flex items-start gap-4">
                          {applicant.avatar_url ? (
                            <img
                              src={applicant.avatar_url}
                              alt={applicant.full_name}
                              className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-amber-400/35"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-base font-extrabold text-amber-400">
                              {getInitials(applicant.full_name)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <h3 className="truncate text-base font-extrabold text-slate-900">
                                  {applicant.full_name}
                                </h3>
                                {hasTwoCells && (
                                  <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                                    {t.admin.twoCellsBadge}
                                  </span>
                                )}
                              </div>
                              <MemberStatusBadge status="pending" />
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {[applicant.academic_year, applicant.specialty]
                                .filter(Boolean)
                                .join(' • ') || '—'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3.5 w-3.5 text-slate-400" />
                                {applicant.email}
                              </span>
                              {applicant.phone && (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                                  {applicant.phone}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                              {applicant.member_code} • {formatShortDate(applicant.created_at, lang)}
                            </p>
                          </div>
                        </div>

                        {/* Applicant Skills Display */}
                        <div className="mt-4 rounded-2xl border border-amber-200/70 bg-amber-50/50 p-3">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                            {t.admin.skillsBadge}
                          </p>
                          {skills.length > 0 ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {skills.map((sk) => (
                                <span
                                  key={sk}
                                  className="rounded-full border border-amber-300/70 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-800"
                                >
                                  {sk}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-1 text-xs text-slate-500">{t.admin.noSkills}</p>
                          )}
                        </div>

                        {/* Primary + Secondary Cell selectors + Optional Club Role */}
                        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                {t.admin.assignedCell}
                              </label>
                              <select
                                value={selectedCell}
                                onChange={(e) => {
                                  const nextPrimary = e.target.value;
                                  setApplicantCells((prev) => ({
                                    ...prev,
                                    [applicant.id]: nextPrimary,
                                  }));
                                  if (selectedSecondaryCell === nextPrimary) {
                                    setApplicantSecondaryCells((prev) => ({
                                      ...prev,
                                      [applicant.id]: '',
                                    }));
                                  }
                                }}
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                              >
                                {localizedCells.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.emoji} {c.localizedName}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                {t.admin.secondaryCellLabel}
                              </label>
                              <select
                                value={selectedSecondaryCell}
                                onChange={(e) =>
                                  setApplicantSecondaryCells((prev) => ({
                                    ...prev,
                                    [applicant.id]: e.target.value,
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                              >
                                <option value="">{t.admin.noSecondaryOption}</option>
                                {localizedCells
                                  .filter((c) => c.id !== selectedCell)
                                  .map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.emoji} {c.localizedName}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                {t.admin.clubRoleLabel}
                              </label>
                              {autoRolePreview.isSpecific && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                  <Award className="h-3 w-3 text-amber-600" />
                                  {autoRolePreview.label}
                                </span>
                              )}
                            </div>
                            <input
                              type="text"
                              list="club-role-presets"
                              value={selectedRole}
                              onChange={(e) =>
                                setApplicantRoles((prev) => ({
                                  ...prev,
                                  [applicant.id]: e.target.value,
                                }))
                              }
                              placeholder={t.admin.clubRolePlaceholder}
                              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRejectApplicant(applicant)}
                              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
                            >
                              <X className="h-4 w-4" />
                              {t.admin.reject}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApproveApplicant(applicant)}
                              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                            >
                              {isBusy ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                              {t.admin.accept}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {rejectedApplicants.length > 0 && (
                <div className="rounded-3xl border border-slate-200 bg-white p-6">
                  <h3 className="text-sm font-extrabold text-slate-800">
                    {t.admin.rejectedArchive} ({rejectedApplicants.length})
                  </h3>
                  <div className="mt-3 divide-y divide-slate-100">
                    {rejectedApplicants.map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{app.full_name}</p>
                          <p className="text-slate-500">
                            {app.email} •{' '}
                            {getLocalizedCellName(app.cell?.slug, app.cell?.name, lang)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === app.id}
                          onClick={() => handleApproveApplicant(app)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {t.admin.acceptAnyway}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: SUIVI & DISCIPLINE (avec Skills & Attendance)              */}
          {/* ================================================================= */}
          {activeTab === 'discipline' && (
            <div className="space-y-8">
              {/* Sub-panel A: Event Attendance Roll Call */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      {t.admin.rollCallTitle}
                    </h2>
                    <p className="text-xs text-slate-500">{t.admin.rollCallSub}</p>
                  </div>

                  <select
                    value={selectedRollCallEventId}
                    onChange={(e) => setSelectedRollCallEventId(e.target.value)}
                    className="w-full sm:w-80 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"
                  >
                    {events.length === 0 ? (
                      <option value="">{t.admin.noEventsOption}</option>
                    ) : (
                      events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title} ({formatShortDate(ev.event_date, lang)})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {rollCallRows.length === 0 ? (
                  <p className="mt-5 rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                    {t.admin.noRollCallRows}
                  </p>
                ) : (
                  <div className="mt-5 divide-y divide-slate-100">
                    {rollCallRows.map((row) => (
                      <div
                        key={row.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {row.member?.full_name || '—'}
                            </p>
                            <span className="font-mono text-[11px] text-slate-400">
                              {row.member?.member_code}
                            </span>
                            <AttendanceBadge status={row.attendance_status} />
                          </div>
                          <p className="text-xs text-slate-500">
                            {t.portal.rolePrefix}{' '}
                            <strong className="text-slate-700">{row.role?.title}</strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {[
                            {
                              value: 'present',
                              label: t.admin.presentBtn,
                              activeClass: 'bg-emerald-600 text-white border-emerald-600',
                              idleClass:
                                'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50',
                            },
                            {
                              value: 'absent',
                              label: t.admin.absentBtn,
                              activeClass: 'bg-amber-500 text-white border-amber-500',
                              idleClass:
                                'bg-white text-amber-700 border-amber-200 hover:bg-amber-50',
                            },
                            {
                              value: 'no_show',
                              label: t.admin.noShowBtn,
                              activeClass: 'bg-rose-600 text-white border-rose-600',
                              idleClass:
                                'bg-white text-rose-700 border-rose-200 hover:bg-rose-50',
                            },
                          ].map((btn) => {
                            const isSelected = row.attendance_status === btn.value;
                            return (
                              <button
                                key={btn.value}
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => handleMarkAttendance(row.id, btn.value)}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                                  isSelected ? btn.activeClass : btn.idleClass
                                }`}
                              >
                                {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sub-panel B: All Members Activity & Skills Table */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      {t.admin.registryTitle}
                    </h2>
                    <p className="text-xs text-slate-500">{t.admin.registrySub}</p>
                  </div>

                  <div className="relative w-full md:w-72">
                    <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder={t.admin.searchMembers}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Activity filter pills */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: `${t.admin.filterAll} (${managedMembers.length})` },
                    { key: 'active', label: `${t.admin.filterActive} (${kpis.active})` },
                    { key: 'sleeping', label: `${t.admin.filterSleeping} (${kpis.sleeping})` },
                    {
                      key: 'warning',
                      label: `${t.admin.filterWarning} (${
                        managedMembers.filter((m) => m.activityLevel === 'warning').length
                      })`,
                    },
                    { key: 'suspended', label: `${t.admin.filterSuspended} (${kpis.suspended})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setActivityFilter(f.key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        activityFilter === f.key
                          ? 'bg-slate-900 text-amber-400'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-start text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 pe-4 text-start">{t.admin.colMember}</th>
                        <th className="py-3 px-3 text-start">{t.admin.colCell}</th>
                        <th className="py-3 px-3 text-start">{t.admin.colSkills}</th>
                        <th className="py-3 px-3 text-start">{t.admin.colActivity}</th>
                        <th className="py-3 px-2 text-center">{t.admin.colPresent}</th>
                        <th className="py-3 px-2 text-center">{t.admin.colAbsent}</th>
                        <th className="py-3 px-2 text-center">{t.admin.colNoShow}</th>
                        <th className="py-3 ps-3 text-end">{t.admin.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredManagedMembers.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-slate-500">
                            {t.admin.noMembersFilter}
                          </td>
                        </tr>
                      ) : (
                        filteredManagedMembers.map((member) => {
                          const isSelf = member.id === adminProfile?.id;
                          const skills = parseSkillsList(member.skills);
                          const cellLabel = getLocalizedCellName(
                            member.cell?.slug,
                            member.cell?.name,
                            lang
                          );
                          const secondaryCellLabel = member.secondary_cell_id
                            ? getLocalizedCellName(
                                member.secondary_cell?.slug,
                                member.secondary_cell?.name,
                                lang
                              )
                            : null;
                          const clubRoleInfo = resolveOfficialClubRole(member, lang);
                          const vipInfo = getVipTechProfile(member.full_name, lang);

                          return (
                            <tr
                              key={member.id}
                              className={
                                member.status === 'suspended'
                                  ? 'bg-rose-50/40'
                                  : member.activityLevel === 'sleeping'
                                  ? 'bg-slate-50/50'
                                  : ''
                              }
                            >
                              <td className="py-3.5 pe-4">
                                <div className="flex items-center gap-3">
                                  {member.avatar_url ? (
                                    <img
                                      src={member.avatar_url}
                                      alt={member.full_name}
                                      className="h-9 w-9 shrink-0 rounded-xl object-cover"
                                    />
                                  ) : (
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-amber-400">
                                      {getInitials(member.full_name)}
                                    </span>
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <p className="truncate font-bold text-slate-900">
                                        {member.full_name}
                                      </p>
                                      {member.role === 'admin' && (
                                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                                          Admin
                                        </span>
                                      )}
                                      {vipInfo && (
                                        <span className="rounded bg-gradient-to-r from-slate-950 to-amber-900 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300 border border-amber-400/50">
                                          VIP TECH
                                        </span>
                                      )}
                                    </div>
                                    {clubRoleInfo.isSpecific && (
                                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                                        <Award className="h-3 w-3 shrink-0" />
                                        {clubRoleInfo.label}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                                      <Link
                                        to={`/verify/${encodeURIComponent(member.member_code)}`}
                                        className="font-mono hover:text-emerald-700 hover:underline inline-flex items-center gap-0.5"
                                      >
                                        {member.member_code}
                                        <ExternalLink className="h-3 w-3" />
                                      </Link>
                                      <span>• {member.email}</span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-3">
                                <div className="flex flex-col gap-1">
                                  <span className="inline-flex w-fit items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                    {cellLabel}
                                  </span>
                                  {secondaryCellLabel && (
                                    <span className="inline-flex w-fit items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                                      + {secondaryCellLabel}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 max-w-[200px]">
                                {skills.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {skills.slice(0, 3).map((sk) => (
                                      <span
                                        key={sk}
                                        className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900"
                                      >
                                        {sk}
                                      </span>
                                    ))}
                                    {skills.length > 3 && (
                                      <span className="text-[10px] font-bold text-slate-400">
                                        +{skills.length - 3}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="py-3.5 px-3">
                                <ActivityLevelBadge level={member.activityLevel} />
                              </td>
                              <td className="py-3.5 px-2 text-center font-bold text-emerald-700">
                                {member.stats.present}
                              </td>
                              <td className="py-3.5 px-2 text-center font-bold text-amber-700">
                                {member.stats.absent}
                              </td>
                              <td className="py-3.5 px-2 text-center font-bold text-rose-700">
                                {member.stats.noShow}
                              </td>
                              <td className="py-3.5 ps-3 text-end">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busyId === member.id}
                                    onClick={() => openEditMemberModal(member)}
                                    title={t.admin.editMemberBtn}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 transition-colors"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>

                                  {isSelf ? (
                                    <span className="text-[11px] font-medium text-slate-400">
                                      {t.admin.yourAccount}
                                    </span>
                                  ) : member.status === 'suspended' ? (
                                    <button
                                      type="button"
                                      disabled={busyId === member.id}
                                      onClick={() => handleReactivateMember(member)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                                    >
                                      <RotateCcw className="h-3.5 w-3.5" />
                                      {t.admin.reactivate}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={busyId === member.id}
                                      onClick={() => setSuspendTarget(member)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors"
                                    >
                                      <UserX className="h-3.5 w-3.5" />
                                      {t.admin.suspendBtn}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: GESTION DES ÉVÉNEMENTS + GROUPES INSTAGRAM DES CELLULES    */}
          {/* ================================================================= */}
          {activeTab === 'events' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Create Event Form */}
                <form
                  onSubmit={handleCreateEvent}
                  className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 self-start"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CalendarPlus className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        {t.admin.createEventTitle}
                      </h2>
                      <p className="text-xs text-slate-500">{t.admin.createEventSub}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      {t.admin.evTitle}
                    </label>
                    <input
                      type="text"
                      required
                      value={eventForm.title}
                      onChange={(e) =>
                        setEventForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder={t.admin.evTitlePlaceholder}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t.admin.evType}
                      </label>
                      <select
                        value={eventForm.event_type}
                        onChange={(e) =>
                          setEventForm((f) => ({ ...f, event_type: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="workshop">{t.eventTypes.workshop}</option>
                        <option value="conference">{t.eventTypes.conference}</option>
                        <option value="exhibition">{t.eventTypes.exhibition}</option>
                        <option value="field_trip">{t.eventTypes.field_trip}</option>
                        <option value="internal">{t.eventTypes.internal}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t.admin.evLocation}
                      </label>
                      <input
                        type="text"
                        required
                        value={eventForm.location}
                        onChange={(e) =>
                          setEventForm((f) => ({ ...f, location: e.target.value }))
                        }
                        placeholder={t.admin.evLocationPlaceholder}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                            {t.admin.evStart}
                          </label>
                          {eventForm.event_date && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                                draftDateIsPast
                                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {draftDateIsPast
                                ? t.admin.evStatusCompleted
                                : t.admin.evStatusUpcoming}
                            </span>
                          )}
                        </div>
                        <input
                          type="datetime-local"
                          required
                          value={eventForm.event_date}
                          onChange={(e) =>
                            setEventForm((f) => ({ ...f, event_date: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                          {t.admin.evEnd}
                        </label>
                        <input
                          type="datetime-local"
                          value={eventForm.end_date}
                          onChange={(e) =>
                            setEventForm((f) => ({ ...f, end_date: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Archive className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      {t.admin.evDatePastHint}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      {t.admin.evDesc}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={eventForm.description}
                      onChange={(e) =>
                        setEventForm((f) => ({ ...f, description: e.target.value }))
                      }
                      placeholder={t.admin.evDescPlaceholder}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={eventForm.is_public}
                        onChange={(e) =>
                          setEventForm((f) => ({ ...f, is_public: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                      />
                      {t.admin.evPublic}
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={eventForm.is_internal_registration_open}
                        onChange={(e) =>
                          setEventForm((f) => ({
                            ...f,
                            is_internal_registration_open: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                      />
                      {t.admin.evOpenRoles}
                    </label>
                  </div>

                  {/* Dynamic Roles Builder */}
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t.admin.evRolesTitle}
                      </p>
                      <button
                        type="button"
                        onClick={handleAddDraftRole}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {t.admin.addRole}
                      </button>
                    </div>

                    {draftRoles.map((role, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={role.title}
                            onChange={(e) =>
                              handleUpdateDraftRole(idx, 'title', e.target.value)
                            }
                            placeholder={t.admin.roleTitlePlaceholder}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                          />
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={role.slots_total}
                            onChange={(e) =>
                              handleUpdateDraftRole(idx, 'slots_total', e.target.value)
                            }
                            className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center text-xs font-bold focus:border-emerald-500 focus:outline-none"
                          />
                          {draftRoles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDraftRole(idx)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={role.description}
                          onChange={(e) =>
                            handleUpdateDraftRole(idx, 'description', e.target.value)
                          }
                          placeholder={t.admin.roleDescPlaceholder}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={creatingEvent}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-60 transition-all"
                  >
                    {creatingEvent ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t.admin.publishing}
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="h-4 w-4" />
                        {t.admin.publishEvent}
                      </>
                    )}
                  </button>
                </form>

                {/* Existing Events List with All / Upcoming / Archived Filter */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <h2 className="text-base font-extrabold text-slate-900">
                      {t.admin.eventsListTitle} ({events.length})
                    </h2>

                    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1">
                      {[
                        {
                          key: 'all',
                          label: t.admin.evFilterAll,
                          count: events.length,
                        },
                        {
                          key: 'upcoming',
                          label: t.admin.evFilterUpcoming,
                          count: upcomingAdminEvents.length,
                        },
                        {
                          key: 'archived',
                          label: t.admin.evFilterArchived,
                          count: archivedAdminEvents.length,
                        },
                      ].map((tab) => {
                        const active = eventTimeFilter === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setEventTimeFilter(tab.key)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                              active
                                ? 'bg-slate-950 text-amber-400 shadow-sm'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                                active
                                  ? 'bg-amber-400/20 text-amber-300'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {tab.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {events.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                      {t.admin.noEventsCreated}
                    </div>
                  ) : filteredAdminEvents.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                      {t.admin.noEventsInFilter}
                    </div>
                  ) : (
                    filteredAdminEvents.map((ev) => {
                      const typeMeta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.workshop;
                      const evParts = participations.filter((p) => p.event_id === ev.id);
                      const past = isPastEvent(ev);

                      return (
                        <div
                          key={ev.id}
                          className={`rounded-3xl border p-5 shadow-sm transition-colors ${
                            past
                              ? 'border-amber-200/70 bg-slate-50/70'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {past ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                    {t.admin.evStatusCompleted}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                    <Clock className="h-3 w-3" />
                                    {t.admin.evStatusUpcoming}
                                  </span>
                                )}
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeMeta.badgeClass}`}
                                >
                                  {t.eventTypes[ev.event_type] || t.eventTypes.workshop}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                                  <Users className="h-3 w-3 text-emerald-600" />
                                  {evParts.length} {t.admin.registeredPlural}
                                </span>
                              </div>
                              <h3 className="mt-2 text-base font-extrabold text-slate-900">
                                {ev.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-500">
                                <Calendar className="me-1 inline h-3.5 w-3.5 text-emerald-600" />
                                {formatEventDate(ev.event_date, lang)} •{' '}
                                {formatEventTime(ev.event_date, lang)} • {ev.location}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyId === ev.id}
                                onClick={() => handleToggleEventRegistration(ev)}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                                  ev.is_internal_registration_open
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {ev.is_internal_registration_open
                                  ? t.admin.regOpen
                                  : t.admin.regClosed}
                              </button>
                              <button
                                type="button"
                                disabled={busyId === ev.id}
                                onClick={() => handleDeleteEvent(ev)}
                                className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {ev.event_roles?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                              {ev.event_roles.map((r) => {
                                const filled = evParts.filter((p) => p.role_id === r.id).length;
                                return (
                                  <span
                                    key={r.id}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                                  >
                                    {r.title}
                                    <span className="font-mono text-[11px] font-bold text-emerald-700">
                                      {filled}/{r.slots_total}
                                    </span>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Cell Instagram Group Links Configuration */}
              {adminCells.length > 0 && (
                <div className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-pink-500 to-purple-600 text-white">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        {t.admin.groupLinksTitle}
                      </h2>
                      <p className="text-xs text-slate-500">{t.admin.groupLinksSub}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {adminCells.map((cell) => {
                      const localizedName = getLocalizedCellName(cell.slug, cell.name, lang);
                      return (
                        <div
                          key={cell.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                        >
                          <label className="block text-xs font-extrabold text-slate-800">
                            {localizedName}
                          </label>
                          <div className="mt-2 flex gap-2">
                            <input
                              type="url"
                              dir="ltr"
                              value={groupDrafts[cell.id] ?? ''}
                              onChange={(e) =>
                                setGroupDrafts((prev) => ({
                                  ...prev,
                                  [cell.id]: e.target.value,
                                }))
                              }
                              placeholder="https://ig.me/j/... or https://instagram.com/..."
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={savingGroupId === cell.id}
                              onClick={() => handleSaveGroupLink(cell.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                            >
                              {savingGroupId === cell.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="h-3.5 w-3.5" />
                              )}
                              {t.admin.saveBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Shared Role Presets Datalist */}
      <datalist id="club-role-presets">
        {CLUB_ROLE_PRESETS.map((preset) => (
          <option key={preset.value} value={preset[lang] || preset.fr} />
        ))}
      </datalist>

      {/* Edit Member Cells & Official Club Role Modal */}
      {editMemberTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-up space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {t.admin.editModalTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editMemberTarget.full_name} • {editMemberTarget.member_code}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditMemberTarget(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    {t.admin.assignedCell}
                  </label>
                  <select
                    value={editMemberDraft.cell_id}
                    onChange={(e) => {
                      const nextPrimary = e.target.value;
                      setEditMemberDraft((prev) => ({
                        ...prev,
                        cell_id: nextPrimary,
                        secondary_cell_id:
                          prev.secondary_cell_id === nextPrimary
                            ? ''
                            : prev.secondary_cell_id,
                      }));
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {localizedCells.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.emoji} {c.localizedName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    {t.admin.secondaryCellLabel}
                  </label>
                  <select
                    value={editMemberDraft.secondary_cell_id}
                    onChange={(e) =>
                      setEditMemberDraft((prev) => ({
                        ...prev,
                        secondary_cell_id: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    <option value="">{t.admin.noSecondaryOption}</option>
                    {localizedCells
                      .filter((c) => c.id !== editMemberDraft.cell_id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.emoji} {c.localizedName}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t.admin.clubRoleLabel}
                </label>
                <input
                  type="text"
                  list="club-role-presets"
                  value={editMemberDraft.club_role}
                  onChange={(e) =>
                    setEditMemberDraft((prev) => ({
                      ...prev,
                      club_role: e.target.value,
                    }))
                  }
                  placeholder={t.admin.clubRolePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {CLUB_ROLE_PRESETS.slice(0, 8).map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setEditMemberDraft((prev) => ({
                          ...prev,
                          club_role: preset.value,
                        }))
                      }
                      className="rounded-full border border-amber-200 bg-amber-50/70 px-2.5 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-100 transition-colors"
                    >
                      {preset[lang] || preset.fr}
                    </button>
                  ))}
                  {editMemberDraft.club_role && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditMemberDraft((prev) => ({ ...prev, club_role: '' }))
                      }
                      className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-200"
                    >
                      Auto / Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setEditMemberTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t.admin.cancel}
              </button>
              <button
                type="button"
                disabled={busyId === editMemberTarget.id}
                onClick={handleSaveMemberEdits}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {busyId === editMemberTarget.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {t.admin.saveMemberBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Suspension Modal */}
      {suspendTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl animate-fade-up">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {t.admin.suspendModalTitle}
                </h3>
                <p className="text-xs text-slate-500">{suspendTarget.full_name}</p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs leading-relaxed text-rose-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>{t.admin.suspendModalWarn}</p>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t.admin.cancel}
              </button>
              <button
                type="button"
                disabled={busyId === suspendTarget.id}
                onClick={handleConfirmSuspend}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {busyId === suspendTarget.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t.admin.confirmSuspend}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
