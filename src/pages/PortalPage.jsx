import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import {
  AlertCircle,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Instagram,
  KeyRound,
  Loader2,
  MapPin,
  Maximize2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase, uploadMemberAvatar } from '../lib/supabase';
import { CLUB_CONFIG } from '../config/clubConfig';
import { getLocalizedCellName } from '../data/clubStructure';
import { DigitalIdCard } from '../components/DigitalIdCard';
import { MishkatIdCard } from '../components/MishkatIdCard';
import { KhatamStar } from '../components/ZelligePattern';
import { FullscreenCardModal } from '../components/FullscreenCardModal';
import { CommitmentModal } from '../components/CommitmentModal';
import { AttendanceBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { getMishkatLeaderProfile } from '../utils/mishkatCard';
import {
  EVENT_TYPE_META,
  formatEventDate,
  formatEventTime,
  parseSkillsList,
} from '../data/fallbackData';

export function PortalPage() {
  const { profile, isAdmin, refreshProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const cardRef = useRef(null);
  const avatarInputRef = useRef(null);

  const [downloadingPng, setDownloadingPng] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [activeCardTab, setActiveCardTab] = useState('standard'); // 'standard' | 'mishkat'

  const [groupInfo, setGroupInfo] = useState(null);
  const [events, setEvents] = useState([]);
  const [roleCounts, setRoleCounts] = useState({});
  const [myParticipations, setMyParticipations] = useState([]);
  const [loadingPortal, setLoadingPortal] = useState(true);

  const [pendingClaim, setPendingClaim] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  // Collapsible Security / Change Password card state
  const [securityOpen, setSecurityOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const loadPortalData = useCallback(async () => {
    if (!profile?.id) return;
    setLoadingPortal(true);

    try {
      const [groupRes, eventsRes, statsRes, myPartRes] = await Promise.all([
        supabase.rpc('get_my_cell_whatsapp'),
        supabase
          .from('events')
          .select(
            'id, title, description, event_type, event_date, end_date, location, is_public, is_internal_registration_open, event_roles(id, title, description, slots_total)'
          )
          .gte('event_date', new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString())
          .order('event_date', { ascending: true }),
        supabase.rpc('get_event_role_stats'),
        supabase
          .from('event_participations')
          .select(
            'id, event_id, role_id, attendance_status, committed_at, event:events(id, title, event_date, location), role:event_roles(id, title)'
          )
          .eq('user_id', profile.id)
          .order('committed_at', { ascending: false }),
      ]);

      if (groupRes.data && !groupRes.error) {
        setGroupInfo(groupRes.data);
      }

      if (eventsRes.data && !eventsRes.error) {
        setEvents(eventsRes.data);
      }

      if (statsRes.data && !statsRes.error) {
        const countMap = {};
        for (const row of statsRes.data) {
          countMap[row.role_id] = Number(row.filled_count) || 0;
        }
        setRoleCounts(countMap);
      }

      if (myPartRes.data && !myPartRes.error) {
        setMyParticipations(myPartRes.data);
      }
    } catch (err) {
      console.error('[3BEE CELL] Portal load error:', err);
    } finally {
      setLoadingPortal(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const participationByEvent = useMemo(() => {
    const map = {};
    for (const p of myParticipations) {
      map[p.event_id] = p;
    }
    return map;
  }, [myParticipations]);

  const statsSummary = useMemo(() => {
    let present = 0;
    let registered = 0;
    let noShow = 0;
    for (const p of myParticipations) {
      if (p.attendance_status === 'present') present += 1;
      else if (p.attendance_status === 'registered') registered += 1;
      else if (p.attendance_status === 'no_show') noShow += 1;
    }
    return { present, registered, noShow, total: myParticipations.length };
  }, [myParticipations]);

  const memberSkills = useMemo(() => parseSkillsList(profile?.skills), [profile?.skills]);
  const mishkatProfile = useMemo(
    () => getMishkatLeaderProfile(profile?.full_name, lang),
    [profile?.full_name, lang]
  );
  const showingMishkatCard = Boolean(mishkatProfile && activeCardTab === 'mishkat');
  const cellLabel = getLocalizedCellName(
    profile?.cell?.slug,
    groupInfo?.cell_name || profile?.cell?.name,
    lang
  );

  const handleDownloadPng = async () => {
    if (!cardRef.current || downloadingPng) return;
    setDownloadingPng(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: showingMishkatCard ? '#041d18' : '#020617',
      });
      const link = document.createElement('a');
      link.download = showingMishkatCard
        ? `3BEE-CELL-Mishkat-${profile?.member_code || 'Head'}.png`
        : `3BEE-CELL-Carte-${profile?.member_code || 'Member'}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast({
        type: 'success',
        title: t.portal.downloadPng,
        description: t.portal.instaBrowserTip,
      });
    } catch (err) {
      console.error('[3BEE CELL] PNG export error:', err);
      showToast({
        type: 'warning',
        title: t.portal.fullscreenBtn,
        description: t.portal.instaBrowserTip,
      });
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleUpdateAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadMemberAvatar(file, profile.id);
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: url })
        .eq('id', profile.id);

      if (error) throw error;
      await refreshProfile();
      showToast({
        type: 'success',
        title: t.portal.changePhoto,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        description: err?.message,
      });
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleConfirmClaim = async () => {
    if (!pendingClaim || claiming) return;
    setClaiming(true);
    try {
      const { error } = await supabase.rpc('claim_event_role', {
        p_event_id: pendingClaim.event.id,
        p_role_id: pendingClaim.role.id,
      });

      if (error) throw error;

      showToast({
        type: 'success',
        title: t.portal.confirmedTitle,
        description: `${t.portal.assignedRole} ${pendingClaim.role.title}`,
      });
      setPendingClaim(null);
      await loadPortalData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        description: err?.message,
      });
    } finally {
      setClaiming(false);
    }
  };

  const handleCancelParticipation = async (participation) => {
    if (cancellingId) return;
    setCancellingId(participation.id);
    try {
      const { error } = await supabase
        .from('event_participations')
        .delete()
        .eq('id', participation.id);

      if (error) throw error;

      showToast({
        type: 'info',
        title: t.portal.cancelBtn,
      });
      await loadPortalData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        description: err?.message,
      });
    } finally {
      setCancellingId(null);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (updatingPassword) return;

    setPasswordError('');
    setPasswordSuccess(false);

    if (newPassword.length < 6) {
      setPasswordError(t.portal.passwordErrorShort);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(t.portal.passwordErrorMismatch);
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        const lower = (error.message || '').toLowerCase();
        if (
          lower.includes('different from the old password') ||
          lower.includes('same_password') ||
          error.code === 'same_password'
        ) {
          throw new Error(t.portal.passwordErrorSame);
        }
        throw new Error(t.portal.passwordErrorGeneric);
      }

      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess(true);
      showToast({
        type: 'success',
        title: t.portal.passwordUpdatedTitle,
        description: t.portal.passwordUpdatedDesc,
      });
    } catch (err) {
      setPasswordError(err?.message || t.portal.passwordErrorGeneric);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const cellGroupUrl = groupInfo?.whatsapp_link;
  const hasSecondaryCell = Boolean(
    profile?.secondary_cell_id || profile?.secondary_cell?.id || groupInfo?.secondary_cell_id
  );
  const secondaryCellLabel = hasSecondaryCell
    ? getLocalizedCellName(
        profile?.secondary_cell?.slug || groupInfo?.secondary_cell_slug,
        groupInfo?.secondary_cell_name || profile?.secondary_cell?.name,
        lang
      )
    : null;
  const secondaryGroupUrl = groupInfo?.secondary_whatsapp_link;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.portal.approvedBadge}
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.portal.hello} {profile?.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.portal.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              {t.portal.adminDashBtn}
            </Link>
          )}
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 transition-colors">
            {uploadingAvatar ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            ) : (
              <Camera className="h-4 w-4 text-emerald-600" />
            )}
            {profile?.avatar_url ? t.portal.changePhoto : t.portal.addPhoto}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUpdateAvatar}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Main layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Digital ID + Instagram Groups + Skills + Tracker */}
        <div className="lg:col-span-5 space-y-6">
          {/* Digital ID Section */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                {t.portal.cardSectionTitle}
              </h2>
              <Link
                to={`/verify/${encodeURIComponent(profile?.member_code || '')}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
              >
                <QrCode className="h-3.5 w-3.5" />
                {t.portal.testQr}
              </Link>
            </div>

            {/* Exclusive Dual-Card Switcher (only for Dekhissi Fatna — Head of Mishkat Space) */}
            {mishkatProfile && (
              <div
                className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-amber-300/60 bg-slate-100/90 p-1"
                role="tablist"
                aria-label="Card Edition Switcher"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!showingMishkatCard}
                  onClick={() => setActiveCardTab('standard')}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                    !showingMishkatCard
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.portal.clubCardTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={showingMishkatCard}
                  onClick={() => setActiveCardTab('mishkat')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all ${
                    showingMishkatCard
                      ? 'bg-[#05241e] text-amber-300 ring-1 ring-amber-400/60 shadow-sm'
                      : 'text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  <KhatamStar className="h-3.5 w-3.5 text-amber-400" strokeWidth={2.2} />
                  {t.portal.mishkatCardTab}
                </button>
              </div>
            )}

            <div className="flex justify-center">
              {showingMishkatCard ? (
                <MishkatIdCard
                  ref={cardRef}
                  profile={profile}
                  mishkat={mishkatProfile}
                />
              ) : (
                <DigitalIdCard ref={cardRef} profile={profile} />
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloadingPng}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {downloadingPng ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {t.portal.downloadPng}
              </button>

              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-amber-300 hover:bg-amber-50/50 transition-colors"
              >
                <Maximize2 className="h-4 w-4 text-amber-600" />
                {t.portal.fullscreenBtn}
              </button>
            </div>
            <p className="mt-2.5 text-center text-[11px] text-slate-500">
              {t.portal.instaBrowserTip}
            </p>
          </div>

          {/* Private Instagram Group Chats Card */}
          <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/70 p-6 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-pink-500 to-purple-600 text-white shadow-md">
                <Instagram className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  {t.portal.privateAccessBadge}
                </span>
                <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
                  {t.portal.cellGroupTitle} — {cellLabel}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t.portal.cellGroupDesc}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {cellGroupUrl ? (
                <a
                  href={cellGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:brightness-105 transition-all"
                >
                  <Instagram className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {t.portal.joinCellGroupBtn} ({cellLabel})
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  {t.portal.noGroupLink}
                </div>
              )}

              {hasSecondaryCell && (
                secondaryGroupUrl ? (
                  <a
                    href={secondaryGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-teal-600/20 hover:brightness-105 transition-all"
                  >
                    <Instagram className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {t.portal.joinSecondaryCellGroupBtn} ({secondaryCellLabel})
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    {secondaryCellLabel} — {t.portal.noGroupLink}
                  </div>
                )
              )}

              <a
                href={CLUB_CONFIG.links.generalInstagramGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-amber-50 transition-colors"
              >
                <Instagram className="h-4 w-4 text-pink-600" />
                {t.portal.joinGeneralGroupBtn}
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Registered Member Skills */}
          {memberSkills.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <Sparkles className="h-4 w-4 text-amber-600" />
                {t.portal.mySkillsTitle}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {memberSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Personal Participation Stats */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900">{t.portal.trackerTitle}</h3>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-emerald-50 p-3">
                <p className="text-2xl font-extrabold text-emerald-700">
                  {statsSummary.present}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">{t.portal.present}</p>
              </div>
              <div className="rounded-2xl bg-sky-50 p-3">
                <p className="text-2xl font-extrabold text-sky-700">
                  {statsSummary.registered}
                </p>
                <p className="text-[11px] font-semibold text-sky-800">{t.portal.upcoming}</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-3">
                <p className="text-2xl font-extrabold text-rose-700">{statsSummary.noShow}</p>
                <p className="text-[11px] font-semibold text-rose-800">{t.portal.noShows}</p>
              </div>
            </div>
          </div>

          {/* Collapsible Security / Change Password Card */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => {
                setSecurityOpen((v) => !v);
                setPasswordError('');
                setPasswordSuccess(false);
              }}
              aria-expanded={securityOpen}
              className="flex w-full items-center justify-between gap-3 p-5 sm:p-6 text-start hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {t.portal.securityTitle}
                  </h3>
                  <p className="truncate text-xs text-slate-500">{t.portal.securitySub}</p>
                </div>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                  securityOpen ? 'rotate-180 text-emerald-600' : ''
                }`}
              />
            </button>

            {securityOpen && (
              <form
                onSubmit={handleChangePassword}
                className="space-y-4 border-t border-slate-100 px-5 pb-6 pt-5 sm:px-6 animate-fade-up"
              >
                <div>
                  <label
                    htmlFor="portal-new-password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t.portal.newPasswordLabel}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="portal-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (passwordSuccess) setPasswordSuccess(false);
                      }}
                      placeholder={t.portal.newPasswordPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle new password"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="portal-confirm-password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t.portal.confirmPasswordLabel}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="portal-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (passwordSuccess) setPasswordSuccess(false);
                      }}
                      placeholder={t.portal.confirmPasswordPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle confirm password"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{t.portal.passwordUpdatedDesc}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                >
                  {updatingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.portal.updatingPasswordBtn}
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      {t.portal.updatePasswordBtn}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Upcoming Internal Events & Role Claiming */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {t.portal.eventsTitle}
                </h2>
                <p className="text-xs text-slate-500">{t.portal.eventsSub}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                {events.length} {t.portal.upcomingCount}
              </span>
            </div>

            {loadingPortal ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                {t.portal.loadingPortal}
              </div>
            ) : events.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <Calendar className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-2 text-sm font-bold text-slate-700">
                  {t.portal.noEventsTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500">{t.portal.noEventsDesc}</p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {events.map((ev) => {
                  const myPart = participationByEvent[ev.id];
                  const typeMeta = EVENT_TYPE_META[ev.event_type] || EVENT_TYPE_META.workshop;
                  const roles = ev.event_roles || [];

                  return (
                    <div
                      key={ev.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50"
                    >
                      <div className="border-b border-slate-200/80 bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeMeta.badgeClass}`}
                            >
                              {t.eventTypes[ev.event_type] || t.eventTypes.workshop}
                            </span>
                            {!ev.is_public && (
                              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                                {t.portal.internalOnly}
                              </span>
                            )}
                          </div>
                          {myPart && <AttendanceBadge status={myPart.attendance_status} />}
                        </div>

                        <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                          {ev.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {ev.description}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <Clock className="h-3.5 w-3.5 text-emerald-600" />
                            {formatEventDate(ev.event_date, lang)} •{' '}
                            {formatEventTime(ev.event_date, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-amber-600" />
                            {ev.location}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5">
                        {myPart ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
                            <div className="flex items-start gap-2.5">
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                              <div>
                                <p className="text-xs font-bold text-emerald-900">
                                  {t.portal.confirmedTitle}
                                </p>
                                <p className="text-xs text-emerald-800">
                                  {t.portal.assignedRole}{' '}
                                  <strong>{myPart.role?.title || '—'}</strong>
                                </p>
                              </div>
                            </div>
                            {myPart.attendance_status === 'registered' && (
                              <button
                                type="button"
                                disabled={cancellingId === myPart.id}
                                onClick={() => handleCancelParticipation(myPart)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-colors"
                              >
                                {cancellingId === myPart.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                                {t.portal.cancelBtn}
                              </button>
                            )}
                          </div>
                        ) : !ev.is_internal_registration_open ? (
                          <p className="text-xs font-medium text-slate-500">
                            {t.portal.regClosed}
                          </p>
                        ) : roles.length === 0 ? (
                          <p className="text-xs text-slate-500">{t.portal.noRoles}</p>
                        ) : (
                          <div className="space-y-2.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              {t.portal.openRolesLabel}
                            </p>
                            {roles.map((role) => {
                              const filled = roleCounts[role.id] || 0;
                              const isFull = filled >= role.slots_total;
                              const pct = Math.min(
                                100,
                                Math.round((filled / role.slots_total) * 100)
                              );

                              return (
                                <div
                                  key={role.id}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-bold text-slate-900">
                                        {role.title}
                                      </p>
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                          isFull
                                            ? 'bg-slate-100 text-slate-500'
                                            : 'bg-emerald-50 text-emerald-700'
                                        }`}
                                      >
                                        <Users className="h-3 w-3" />
                                        {filled}/{role.slots_total}
                                      </span>
                                    </div>
                                    {role.description && (
                                      <p className="mt-0.5 text-xs text-slate-500">
                                        {role.description}
                                      </p>
                                    )}
                                    <div className="mt-2 h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-100">
                                      <div
                                        className={`h-full rounded-full ${
                                          isFull ? 'bg-slate-400' : 'bg-emerald-500'
                                        }`}
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    disabled={isFull}
                                    onClick={() => setPendingClaim({ event: ev, role })}
                                    className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 transition-colors"
                                  >
                                    {isFull ? t.portal.full : t.portal.confirmRoleBtn}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* History */}
          {myParticipations.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-extrabold text-slate-900">
                {t.portal.historyTitle}
              </h3>
              <div className="mt-4 divide-y divide-slate-100">
                {myParticipations.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{p.event?.title || '—'}</p>
                      <p className="text-slate-500">
                        {t.portal.rolePrefix}{' '}
                        <strong className="text-slate-700">{p.role?.title || '—'}</strong>{' '}
                        {p.event?.event_date
                          ? `• ${formatEventDate(p.event.event_date, lang)}`
                          : ''}
                      </p>
                    </div>
                    <AttendanceBadge status={p.attendance_status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <FullscreenCardModal
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        profile={profile}
        cardVariant={showingMishkatCard ? 'mishkat' : 'standard'}
        mishkat={mishkatProfile}
      />

      <CommitmentModal
        event={pendingClaim?.event}
        role={pendingClaim?.role}
        submitting={claiming}
        onClose={() => !claiming && setPendingClaim(null)}
        onConfirm={handleConfirmClaim}
      />
    </div>
  );
}
