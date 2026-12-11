import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  CELL_PUBLIC_COLUMNS,
  isMissingSchemaError,
  supabase,
  uploadMemberAvatar,
} from '../lib/supabase';
import { CLUB_CONFIG, SKILL_CHIPS } from '../config/clubConfig';
import { localizeCell } from '../data/clubStructure';
import { FALLBACK_CELLS } from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/Toast';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const fromGatedLink = Boolean(location.state?.fromGatedLink);

  const [cells, setCells] = useState([]);
  const [cellsLoading, setCellsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);

  const academicYears = CLUB_CONFIG.academicYears[lang] || CLUB_CONFIG.academicYears.fr;

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    academicYear: academicYears[0],
    specialty: '',
    cellId: '',
    secondaryCellId: '',
    customSkills: '',
  });

  const [selectedSkillIds, setSelectedSkillIds] = useState([]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const submitLockRef = useRef(false);
  const fileInputRef = useRef(null);

  // Keep academicYear aligned when user switches language before picking one
  useEffect(() => {
    setForm((prev) => {
      const list = CLUB_CONFIG.academicYears[lang] || CLUB_CONFIG.academicYears.fr;
      if (list.includes(prev.academicYear)) return prev;
      return { ...prev, academicYear: list[0] };
    });
  }, [lang]);

  useEffect(() => {
    let active = true;

    async function loadCells() {
      try {
        const { data, error } = await supabase
          .from('cells')
          .select(CELL_PUBLIC_COLUMNS)
          .order('display_order', { ascending: true });

        if (!active) return;

        if (isMissingSchemaError(error)) {
          setSchemaMissing(true);
          setCells(FALLBACK_CELLS);
          setForm((prev) => ({ ...prev, cellId: FALLBACK_CELLS[0].id }));
        } else if (data && data.length > 0) {
          setCells(data);
          const preselectedSlug = searchParams.get('cell');
          const matched = data.find((c) => c.slug === preselectedSlug);
          setForm((prev) => ({
            ...prev,
            cellId: matched ? matched.id : data[0].id,
          }));
        }
      } catch (err) {
        console.error('[3BEE CELL] Error loading cells:', err);
      } finally {
        if (active) setCellsLoading(false);
      }
    }

    loadCells();
    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const localizedCells = useMemo(
    () => cells.map((c) => localizeCell(c, lang)),
    [cells, lang]
  );

  const handleFieldChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => {
      if (field === 'cellId') {
        return {
          ...prev,
          cellId: val,
          secondaryCellId: prev.secondaryCellId === val ? '' : prev.secondaryCellId,
        };
      }
      return { ...prev, [field]: val };
    });
    if (errorMsg) setErrorMsg('');
  };

  const toggleSkillChip = (chipId) => {
    setSelectedSkillIds((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const buildSkillsString = () => {
    const chipLabels = SKILL_CHIPS.filter((c) => selectedSkillIds.includes(c.id)).map(
      (c) => c[lang] || c.fr
    );
    const customParts = form.customSkills
      .split(/[,،;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...chipLabels, ...customParts]));
    return merged.join(', ');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(t.register.errors.photoTooBig);
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrorMsg(t.register.errors.photoInvalid);
      return;
    }

    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setErrorMsg('');
  };

  const handleRemoveAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMsg('');

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();
    const specialty = form.specialty.trim();
    const skills = buildSkillsString();

    if (fullName.length < 3) {
      setErrorMsg(t.register.errors.nameShort);
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg(t.register.errors.emailInvalid);
      return;
    }
    if (form.password.length < 6) {
      setErrorMsg(t.register.errors.passwordShort);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg(t.register.errors.passwordMismatch);
      return;
    }
    if (!phone) {
      setErrorMsg(t.register.errors.phoneRequired);
      return;
    }
    if (schemaMissing) {
      setErrorMsg(t.register.errors.schemaMissing);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      let avatarUrl = null;
      if (avatarFile) {
        avatarUrl = await uploadMemberAvatar(avatarFile, 'registrations');
      }

      const secondaryCellClean =
        form.secondaryCellId && form.secondaryCellId !== form.cellId
          ? form.secondaryCellId
          : null;

      const { data, error } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: {
          data: {
            full_name: fullName,
            phone,
            academic_year: form.academicYear,
            specialty,
            skills: skills || null,
            cell_id: form.cellId || null,
            secondary_cell_id: secondaryCellClean,
            avatar_url: avatarUrl,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          throw new Error(t.register.errors.alreadyRegistered);
        }
        throw error;
      }

      // If auto-signed-in, also ensure fields including skills & secondary_cell_id are synced cleanly
      if (data?.session && data?.user) {
        const updatePayload = {
          full_name: fullName,
          phone,
          academic_year: form.academicYear,
          specialty,
          cell_id: form.cellId || null,
          secondary_cell_id: secondaryCellClean,
          avatar_url: avatarUrl,
          skills: skills || null,
        };
        const { error: updateErr } = await supabase
          .from('profiles')
          .update(updatePayload)
          .eq('id', data.user.id);

        // Graceful fallback if v2/v3 SQL hasn't been executed yet
        if (updateErr) {
          const fallbackPayload = {
            full_name: fullName,
            phone,
            academic_year: form.academicYear,
            specialty,
            cell_id: form.cellId || null,
            avatar_url: avatarUrl,
          };
          if (!updateErr.message?.toLowerCase().includes('skills')) {
            fallbackPayload.skills = skills || null;
          }
          await supabase.from('profiles').update(fallbackPayload).eq('id', data.user.id);
        }
        await refreshProfile();
      }

      setSubmittedInfo({
        fullName,
        email,
        needsEmailConfirm: !data?.session,
      });

      showToast({
        type: 'success',
        title: t.register.toastSuccessTitle,
        description: t.register.toastSuccessDesc,
      });
    } catch (err) {
      console.error('[3BEE CELL] Registration error:', err);
      setErrorMsg(err?.message || t.register.errors.generic);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (submittedInfo) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:py-20">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-xl shadow-emerald-900/5 animate-fade-up">
          <div className="h-2 bg-gradient-to-r from-amber-400 via-emerald-500 to-teal-500" />
          <div className="p-7 sm:p-10 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              <Clock className="h-3.5 w-3.5" />
              {t.register.successStatus}
            </span>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
              {t.register.successTitle} {submittedInfo.fullName} !
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {t.register.successBody}
              {submittedInfo.needsEmailConfirm ? (
                <>
                  {' '}
                  {t.register.successConfirmEmail}{' '}
                  <strong>{submittedInfo.email}</strong>
                </>
              ) : null}
            </p>
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-start text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-800">{t.register.nextStepTitle}</p>
              <p>{t.register.nextStepBody}</p>
            </div>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/portal"
                className="w-full sm:w-auto rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                {t.register.goPortal}
              </Link>
              <Link
                to="/"
                className="w-full sm:w-auto rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                {t.register.goHome}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-800">
          {t.register.badge} {CLUB_CONFIG.academicSeason}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {t.register.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t.register.subtitle}</p>
      </div>

      {/* Banner if redirected from a locked link on LinksHubPage */}
      {fromGatedLink && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-semibold text-amber-950 shadow-sm animate-fade-up">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="leading-relaxed">{t.register.gatedRedirectBanner}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8 space-y-5"
      >
        {/* Optional Photo Upload */}
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-300 bg-white">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-7 w-7 text-emerald-500" />
            )}
          </div>
          <div className="flex-1 text-center sm:text-start">
            <p className="text-sm font-bold text-slate-900">
              {t.register.photoTitle}{' '}
              <span className="font-normal text-slate-500">{t.register.optional}</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{t.register.photoDesc}</p>
            <div className="mt-2.5 flex flex-wrap justify-center sm:justify-start gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 transition-colors">
                <Camera className="h-3.5 w-3.5" />
                {avatarFile ? t.register.changePhoto : t.register.uploadPhoto}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
              {avatarFile && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.register.removePhoto}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Name & Phone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-fullname"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.fullName}
            </label>
            <input
              id="reg-fullname"
              type="text"
              required
              autoComplete="name"
              value={form.fullName}
              onChange={handleFieldChange('fullName')}
              placeholder={t.register.fullNamePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.phone}
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              autoComplete="tel"
              value={form.phone}
              onChange={handleFieldChange('phone')}
              placeholder={t.register.phonePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            {t.register.email}
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={handleFieldChange('email')}
            placeholder={t.register.emailPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        {/* Password & Confirm */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.password}
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={handleFieldChange('password')}
                placeholder={t.register.passwordPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-4 pe-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-confirm-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.confirmPassword}
            </label>
            <input
              id="reg-confirm-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleFieldChange('confirmPassword')}
              placeholder={t.register.confirmPasswordPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Academic Year & Specialty */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-year"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.academicYear}
            </label>
            <select
              id="reg-year"
              value={form.academicYear}
              onChange={handleFieldChange('academicYear')}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            >
              {academicYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reg-specialty"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {t.register.specialty}
            </label>
            <input
              id="reg-specialty"
              type="text"
              value={form.specialty}
              onChange={handleFieldChange('specialty')}
              placeholder={t.register.specialtyPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Primary Cell (Required) + Optional Secondary Cell (Max 2 Cells) */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-cell"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                {t.register.desiredCell}
              </label>
              <select
                id="reg-cell"
                required
                disabled={cellsLoading}
                value={form.cellId}
                onChange={handleFieldChange('cellId')}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-60"
              >
                {localizedCells.map((cell) => (
                  <option key={cell.id} value={cell.id}>
                    {cell.emoji} {cell.localizedName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-secondary-cell"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                {t.register.secondaryCell}
              </label>
              <select
                id="reg-secondary-cell"
                disabled={cellsLoading}
                value={form.secondaryCellId}
                onChange={handleFieldChange('secondaryCellId')}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-60"
              >
                <option value="">{t.register.noSecondaryCell}</option>
                {localizedCells
                  .filter((cell) => cell.id !== form.cellId)
                  .map((cell) => (
                    <option key={cell.id} value={cell.id}>
                      {cell.emoji} {cell.localizedName}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">{t.register.twoCellsHint}</p>
        </div>

        {/* SKILLS / مهاراتك (Feature Upgrade 1) */}
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-3">
          <div>
            <label
              htmlFor="reg-skills"
              className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {t.register.skillsLabel}
            </label>
            <p className="mt-0.5 text-xs text-slate-600">{t.register.skillsHint}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SKILL_CHIPS.map((chip) => {
              const selected = selectedSkillIds.includes(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => toggleSkillChip(chip.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                    selected
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50'
                  }`}
                >
                  {selected && <Check className="h-3 w-3" />}
                  {chip[lang] || chip.fr}
                </button>
              );
            })}
          </div>

          <input
            id="reg-skills"
            type="text"
            value={form.customSkills}
            onChange={handleFieldChange('customSkills')}
            placeholder={t.register.skillsPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        {/* Pending info notice */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p className="leading-relaxed">
            <strong>{t.register.pendingNoticeTitle}</strong> {t.register.pendingNoticeBody}
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-65 transition-all"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.register.submittingBtn}
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              {t.register.submitBtn}
            </>
          )}
        </button>

        <p className="text-center text-xs text-slate-500">
          {t.register.alreadyMember}{' '}
          <Link to="/login" className="font-bold text-emerald-700 hover:underline">
            {t.register.loginLink}
          </Link>
        </p>
      </form>
    </div>
  );
}
