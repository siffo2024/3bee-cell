import { useEffect } from 'react';
import { Camera, X } from 'lucide-react';
import { DigitalIdCard } from './DigitalIdCard';
import { MishkatIdCard } from './MishkatIdCard';
import { useLanguage } from '../context/LanguageContext';

export function FullscreenCardModal({
  open,
  onClose,
  profile,
  cardVariant = 'standard',
  mishkat = null,
}) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isMishkat = cardVariant === 'mishkat' && Boolean(mishkat);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t.idCard.officialBadge}
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed end-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-colors"
      >
        <X className="h-4 w-4" />
        {t.idCard.fullscreenClose}
      </button>

      <div className="w-full max-w-[420px] animate-fade-up">
        {isMishkat ? (
          <MishkatIdCard profile={profile} mishkat={mishkat} />
        ) : (
          <DigitalIdCard profile={profile} />
        )}
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-200">
        <Camera className="h-4 w-4 shrink-0 text-amber-400" />
        <span>{t.idCard.fullscreenHint}</span>
      </div>
    </div>
  );
}
