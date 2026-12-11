import { CLUB_CONFIG, LOGO_SRC } from '../config/clubConfig';

export function BioLogo({ size = 'md', showText = true, dark = false, showFullSubtitle = false }) {
  const dimensions = {
    sm: 'h-10 w-10',
    md: 'h-11 w-11',
    lg: 'h-16 w-16',
    xl: 'h-20 w-20',
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${dimensions[size] || dimensions.md} relative shrink-0 overflow-hidden rounded-2xl bg-white p-1 shadow-md ${
          dark
            ? 'ring-2 ring-amber-400/50 shadow-amber-500/15'
            : 'ring-1 ring-amber-500/35 shadow-slate-900/10'
        }`}
      >
        <img
          src={LOGO_SRC}
          alt={CLUB_CONFIG.name}
          crossOrigin="anonymous"
          className="h-full w-full object-contain rounded-xl"
        />
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-base sm:text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            <span className="text-amber-500">3BEE</span>{' '}
            <span className={dark ? 'text-emerald-400' : 'text-emerald-700'}>CELL</span>
          </span>
          <span
            className={`mt-1 text-[10px] font-semibold leading-tight ${
              showFullSubtitle ? 'max-w-[230px]' : 'max-w-[165px] truncate'
            } ${dark ? 'text-slate-300' : 'text-slate-500'}`}
          >
            {CLUB_CONFIG.subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
