import { useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Loader2, MapPin, X } from 'lucide-react';
import { formatEventDate, formatEventTime } from '../data/fallbackData';
import { useLanguage } from '../context/LanguageContext';

export function CommitmentModal({ event, role, onClose, onConfirm, submitting }) {
  const { lang, t } = useLanguage();
  const [acknowledged, setAcknowledged] = useState(false);

  if (!event || !role) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.portal.modalTitle}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900">
              {t.portal.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t.portal.modalRole} {role.title}
            </p>
            <p className="text-sm font-bold text-slate-900">{event.title}</p>
            {role.description && (
              <p className="text-xs leading-relaxed text-slate-600">{role.description}</p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                {formatEventDate(event.event_date, lang)} • {formatEventTime(event.event_date, lang)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-amber-600" />
                {event.location}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950 space-y-1.5">
            <p className="font-bold text-amber-900">{t.portal.modalWarnTitle}</p>
            <p>{t.portal.modalWarnBody}</p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 transition-colors">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs leading-relaxed text-slate-700">
              {t.portal.modalCheckbox}
            </span>
          </label>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {t.portal.modalCancel}
          </button>
          <button
            type="button"
            disabled={!acknowledged || submitting}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.portal.modalConfirming}
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                {t.portal.modalConfirm}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
