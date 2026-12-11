import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Moon,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function MemberStatusBadge({ status }) {
  const { t } = useLanguage();
  const map = {
    approved: {
      label: t.badges.approved,
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    pending: {
      label: t.badges.pending,
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
    },
    rejected: {
      label: t.badges.rejected,
      className: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: XCircle,
    },
    suspended: {
      label: t.badges.suspended,
      className: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: ShieldAlert,
    },
  };

  const info = map[status] || map.pending;
  const Icon = info.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {info.label}
    </span>
  );
}

export function AttendanceBadge({ status }) {
  const { t } = useLanguage();
  const map = {
    registered: {
      label: t.badges.registered,
      className: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    present: {
      label: t.badges.present,
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    absent: {
      label: t.badges.absent,
      className: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    no_show: {
      label: t.badges.no_show,
      className: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  };

  const info = map[status] || map.registered;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.className}`}
    >
      {info.label}
    </span>
  );
}

export function ActivityLevelBadge({ level }) {
  const { t } = useLanguage();
  const map = {
    active: {
      label: t.badges.active,
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Sparkles,
    },
    sleeping: {
      label: t.badges.sleeping,
      className: 'bg-slate-100 text-slate-600 border-slate-300',
      icon: Moon,
    },
    warning: {
      label: t.badges.warning,
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: AlertTriangle,
    },
    suspended: {
      label: t.badges.suspended,
      className: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: ShieldAlert,
    },
  };

  const info = map[level] || map.sleeping;
  const Icon = info.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {info.label}
    </span>
  );
}
