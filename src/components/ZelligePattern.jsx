import { useId } from 'react';

/**
 * Motif géométrique Zellige Algérien / Maghrébin 100 % SVG inline
 * (étoile octogonale Khatam / Rub el Hizb entrelacée + rosaces).
 * Zéro dépendance externe → export PNG html-to-image sans aucun souci CORS.
 */
export function ZelligeBackdrop({
  className = 'opacity-15',
  goldColor = '#facc15',
  emeraldColor = '#34d399',
  tileSize = 64,
}) {
  const uid = useId().replace(/:/g, '');
  const patternId = `zellige-tile-${uid}`;

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={patternId}
          width={tileSize}
          height={tileSize}
          patternUnits="userSpaceOnUse"
          viewBox="0 0 64 64"
        >
          {/* Central 8-point Khatam star (two interlocked rotated squares) */}
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            fill="none"
            stroke={goldColor}
            strokeWidth="1.15"
          />
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            transform="rotate(45 32 32)"
            fill="none"
            stroke={goldColor}
            strokeWidth="1.15"
          />
          {/* Inner octagonal rosette */}
          <polygon
            points="32,23 38.4,25.6 41,32 38.4,38.4 32,41 25.6,38.4 23,32 25.6,25.6"
            fill="none"
            stroke={emeraldColor}
            strokeWidth="0.9"
          />
          <circle cx="32" cy="32" r="2.2" fill={goldColor} />

          {/* Arabesque lattice connectors to tile borders */}
          <path
            d="M32 0 L32 15 M32 49 L32 64 M0 32 L15 32 M49 32 L64 32"
            stroke={emeraldColor}
            strokeWidth="0.85"
          />
          <path
            d="M0 0 L20 20 M64 0 L44 20 M0 64 L20 44 M64 64 L44 44"
            stroke={goldColor}
            strokeOpacity="0.65"
            strokeWidth="0.75"
          />

          {/* Quarter 8-point corner stars so tiles interlock seamlessly */}
          <polygon
            points="0,12 5,5 12,0 0,0"
            fill="none"
            stroke={goldColor}
            strokeWidth="0.9"
          />
          <polygon
            points="64,12 59,5 52,0 64,0"
            fill="none"
            stroke={goldColor}
            strokeWidth="0.9"
          />
          <polygon
            points="0,52 5,59 12,64 0,64"
            fill="none"
            stroke={goldColor}
            strokeWidth="0.9"
          />
          <polygon
            points="64,52 59,59 52,64 64,64"
            fill="none"
            stroke={goldColor}
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Étoile islamique octogonale (Khatam / Rub el Hizb) en SVG inline.
 */
export function KhatamStar({
  className = 'h-6 w-6',
  strokeWidth = 1.8,
  fillOpacity = 0,
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="1.5"
        fill={fillOpacity > 0 ? 'currentColor' : 'none'}
        fillOpacity={fillOpacity}
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="1.5"
        transform="rotate(45 24 24)"
        fill={fillOpacity > 0 ? 'currentColor' : 'none'}
        fillOpacity={fillOpacity}
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <circle cx="24" cy="24" r="3.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Ornements géométriques délicats pour les 4 coins de la carte Mishkat.
 */
export function ZelligeCornerOrnaments() {
  const cornerPath = (
    <svg viewBox="0 0 28 28" className="h-6 w-6 text-amber-300/65" fill="none">
      <path d="M2 20V2H20" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 15V6H15" stroke="currentColor" strokeWidth="1" strokeOpacity="0.8" />
      <rect
        x="4"
        y="4"
        width="4"
        height="4"
        transform="rotate(45 6 6)"
        fill="currentColor"
      />
    </svg>
  );

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-3">
      <div className="absolute top-0 left-0">{cornerPath}</div>
      <div className="absolute top-0 right-0 rotate-90">{cornerPath}</div>
      <div className="absolute bottom-0 right-0 rotate-180">{cornerPath}</div>
      <div className="absolute bottom-0 left-0 -rotate-90">{cornerPath}</div>
    </div>
  );
}

/**
 * Ligne décorative en arc Mihrab / Andalou doré avec étoile octogonale centrée (۞).
 */
export function MihrabArchDivider({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 420 26"
        className="h-6 w-full max-w-md text-amber-400/75"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        {/* Left delicate gold line sloping into pointed Maghrebi arch */}
        <path
          d="M0 14 H145 C172 14 184 3 210 2 C236 3 248 14 275 14 H420"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        {/* Subtle secondary inner arch accent */}
        <path
          d="M90 18 H155 C178 18 190 9 210 8 C230 9 242 18 265 18 H330"
          stroke="#34d399"
          strokeWidth="0.8"
          strokeOpacity="0.45"
        />
      </svg>
      <span className="absolute inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-400/60 bg-[#041b16] text-xs font-bold text-amber-300 shadow-[0_0_12px_rgba(250,204,21,0.35)]">
        ۞
      </span>
    </div>
  );
}
