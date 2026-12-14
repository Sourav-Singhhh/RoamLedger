import React from 'react';
import type { CoverTheme } from '../types/travel';

interface CoverArtworkProps {
  theme: CoverTheme;
  className?: string;
}

const PALETTES: Record<
  CoverTheme,
  { skyFrom: string; skyTo: string; sun: string; back: string; mid: string; front: string; accent: string }
> = {
  goa: {
    skyFrom: '#0EA5E9',
    skyTo: '#FDE68A',
    sun: '#F59E0B',
    back: '#0284C7',
    mid: '#0D9488',
    front: '#0F172A',
    accent: '#FEF3C7',
  },
  kyoto: {
    skyFrom: '#1E293B',
    skyTo: '#FCA5A5',
    sun: '#FB7185',
    back: '#7C2D12',
    mid: '#B91C1C',
    front: '#0F172A',
    accent: '#FDBA74',
  },
  jaipur: {
    skyFrom: '#F97316',
    skyTo: '#FEF3C7',
    sun: '#FDE047',
    back: '#C2410C',
    mid: '#EA580C',
    front: '#7C2D12',
    accent: '#FFFBEB',
  },
  munnar: {
    skyFrom: '#0F766E',
    skyTo: '#CCFBF1',
    sun: '#F0FDFA',
    back: '#115E59',
    mid: '#0D9488',
    front: '#064E3B',
    accent: '#99F6E4',
  },
  manali: {
    skyFrom: '#1E3A8A',
    skyTo: '#BFDBFE',
    sun: '#EFF6FF',
    back: '#334155',
    mid: '#475569',
    front: '#0F172A',
    accent: '#E2E8F0',
  },
  andaman: {
    skyFrom: '#0284C7',
    skyTo: '#A5F3FC',
    sun: '#FEF08A',
    back: '#0891B2',
    mid: '#0D9488',
    front: '#134E4A',
    accent: '#ECFEFF',
  },
  singapore: {
    skyFrom: '#0F172A',
    skyTo: '#38BDF8',
    sun: '#5EEAD4',
    back: '#1E293B',
    mid: '#0F766E',
    front: '#020617',
    accent: '#2DD4BF',
  },
  udaipur: {
    skyFrom: '#1D4ED8',
    skyTo: '#FDE68A',
    sun: '#FBBF24',
    back: '#334155',
    mid: '#0EA5E9',
    front: '#1E293B',
    accent: '#F8FAFC',
  },
};

export const CoverArtwork: React.FC<CoverArtworkProps> = ({
  theme,
  className = 'w-full h-40',
}) => {
  const p = PALETTES[theme];
  const gradId = `sky-${theme}`;

  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyFrom} />
          <stop offset="100%" stopColor={p.skyTo} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#${gradId})`} />

      {/* Sun / Moon */}
      <circle cx="305" cy="58" r="26" fill={p.sun} opacity="0.92" />

      {/* Distant Ridges / Skyline */}
      <path
        d="M0,132 Q85,82 175,118 T335,105 L400,120 L400,200 L0,200 Z"
        fill={p.back}
        opacity="0.72"
      />

      {/* Midground Theme Motif */}
      {theme === 'kyoto' && (
        <g fill={p.front} opacity="0.9">
          <rect x="115" y="92" width="60" height="8" rx="2" />
          <rect x="125" y="100" width="8" height="58" />
          <rect x="157" y="100" width="8" height="58" />
          <rect x="120" y="112" width="50" height="6" rx="2" />
        </g>
      )}
      {(theme === 'jaipur' || theme === 'udaipur') && (
        <g fill={p.accent} opacity="0.88">
          <path d="M90,150 L90,108 L108,92 L126,108 L126,150 Z" />
          <path d="M126,150 L126,96 L152,78 L178,96 L178,150 Z" />
          <path d="M178,150 L178,108 L196,92 L214,108 L214,150 Z" />
        </g>
      )}
      {theme === 'singapore' && (
        <g fill={p.accent} opacity="0.75">
          <rect x="85" y="88" width="16" height="72" rx="2" />
          <rect x="108" y="72" width="18" height="88" rx="2" />
          <rect x="133" y="82" width="16" height="78" rx="2" />
          <rect x="78" y="68" width="80" height="9" rx="4" />
        </g>
      )}
      {(theme === 'goa' || theme === 'andaman') && (
        <g fill={p.front} opacity="0.85">
          <path d="M72,158 Q78,118 92,88" stroke={p.front} strokeWidth="4" fill="none" />
          <path d="M92,88 Q70,82 58,96 Q76,92 92,88 Z" />
          <path d="M92,88 Q112,78 124,94 Q108,90 92,88 Z" />
          <path d="M92,88 Q82,68 68,72 Q82,78 92,88 Z" />
        </g>
      )}
      {(theme === 'manali' || theme === 'munnar') && (
        <path
          d="M0,155 L75,92 L138,138 L212,78 L290,136 L355,98 L400,132 L400,200 L0,200 Z"
          fill={p.mid}
          opacity="0.88"
        />
      )}

      {/* Foreground Wave / Horizon */}
      <path
        d="M0,152 Q110,136 215,152 T400,148 L400,200 L0,200 Z"
        fill={p.front}
        opacity="0.92"
      />
      <path
        d="M0,168 Q120,156 240,168 T400,164"
        stroke={p.accent}
        strokeWidth="1.5"
        fill="none"
        opacity="0.4"
      />
    </svg>
  );
};
