import React from 'react';
import { motion } from 'motion/react';
import type { Product, ProductColor, ProductFit } from '../types';

interface TeeMockupProps {
  color: ProductColor;
  malayalamScript: string;
  artworkStyle: Product['artworkStyle'];
  customName?: string;
  fit?: ProductFit;
  gsm?: number;
  view?: 'front' | 'back';
  className?: string;
}

const COLOR_MAP: Record<
  ProductColor,
  {
    base: string;
    highlight: string;
    shadow: string;
    fold: string;
    stroke: string;
    ink: string;
    accentInk: string;
  }
> = {
  Black: {
    base: '#1E1B19',
    highlight: '#2A2623',
    shadow: '#110F0E',
    fold: '#141210',
    stroke: '#35302C',
    ink: '#F4EFE6',
    accentInk: '#C6E385',
  },
  White: {
    base: '#F7F4EE',
    highlight: '#FFFFFF',
    shadow: '#E4DDD1',
    fold: '#EAE4DA',
    stroke: '#D6CEC0',
    ink: '#1F0E06',
    accentInk: '#4B5E2A',
  },
  Beige: {
    base: '#E3D3BC',
    highlight: '#EFE2CE',
    shadow: '#CBB79B',
    fold: '#D5C3A8',
    stroke: '#BFA98A',
    ink: '#1F0E06',
    accentInk: '#1F0E06',
  },
  'Sage Green': {
    base: '#8D9E79',
    highlight: '#9EAD8B',
    shadow: '#73855F',
    fold: '#7C8E68',
    stroke: '#647551',
    ink: '#1F0E06',
    accentInk: '#F9F7F2',
  },
};

export const TeeMockup: React.FC<TeeMockupProps> = ({
  color,
  malayalamScript,
  artworkStyle,
  customName,
  fit = 'Oversized',
  gsm = 220,
  view = 'front',
  className = '',
}) => {
  const palette = COLOR_MAP[color] || COLOR_MAP.Beige;
  const uid = `${color.replace(/\s+/g, '')}-${artworkStyle}-${view}`;
  const displayScript = customName?.trim() ? customName.trim() : malayalamScript;
  const isBoxy = fit === 'Oversized';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-[#F3EFE8] select-none overflow-hidden ${className}`}
    >
      {/* Unified Matte Studio Backdrop Surface */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.65), transparent 55%), radial-gradient(circle at 80% 85%, rgba(31,14,6,0.05), transparent 60%)',
        }}
      />

      <motion.svg
        key={uid}
        initial={{ opacity: 0.84, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        viewBox="0 0 420 440"
        className="relative z-10 w-full h-full max-w-[380px] max-h-[400px]"
        role="img"
        aria-label={`TR1ILD (Trill D) ${color} ${fit} tee featuring ${displayScript}`}
      >
        <defs>
          {/* Realistic Fabric Lighting Gradient */}
          <linearGradient id={`body-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="52%" stopColor={palette.base} />
            <stop offset="100%" stopColor={palette.shadow} />
          </linearGradient>

          <linearGradient id={`sleeveL-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="100%" stopColor={palette.shadow} />
          </linearGradient>

          <linearGradient id={`sleeveR-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.base} />
            <stop offset="100%" stopColor={palette.shadow} />
          </linearGradient>

          <filter id={`drop-${uid}`} x="-12%" y="-10%" width="125%" height="125%">
            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#1F0E06" floodOpacity="0.18" />
          </filter>

          {/* Subtle Cotton Weave Texture */}
          <filter id={`grain-${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="noise" />
            <feColorMatrix type="saturate" values="0" result="monoNoise" />
            <feComponentTransfer in="monoNoise" result="softNoise">
              <feFuncA type="linear" slope="0.06" />
            </feComponentTransfer>
            <feComposite in="softNoise" in2="SourceGraphic" operator="atop" />
          </filter>
        </defs>

        <g filter={`url(#drop-${uid})`}>
          {/* Left Sleeve */}
          <path
            d={
              isBoxy
                ? 'M116 74 L44 132 L78 188 L120 156 Z'
                : 'M124 72 L62 126 L92 174 L126 146 Z'
            }
            fill={`url(#sleeveL-${uid})`}
            filter={`url(#grain-${uid})`}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Right Sleeve */}
          <path
            d={
              isBoxy
                ? 'M304 74 L376 132 L342 188 L300 156 Z'
                : 'M296 72 L358 126 L328 174 L294 146 Z'
            }
            fill={`url(#sleeveR-${uid})`}
            filter={`url(#grain-${uid})`}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Torso Silhouette */}
          <path
            d={
              isBoxy
                ? 'M162 52 C178 66 242 66 258 52 L304 74 L300 156 L300 384 C240 388 180 388 120 384 L120 156 L116 74 Z'
                : 'M166 52 C180 65 240 65 254 52 L296 72 L292 146 L290 384 C236 388 184 388 130 384 L128 146 L124 72 Z'
            }
            fill={`url(#body-${uid})`}
            filter={`url(#grain-${uid})`}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Realistic Natural Drape Folds */}
          <path
            d="M142 152 Q154 245 144 374"
            fill="none"
            stroke={palette.fold}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M278 158 Q268 250 276 372"
            fill="none"
            stroke={palette.shadow}
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.4"
          />
          <path
            d="M174 372 Q210 382 252 372"
            fill="none"
            stroke={palette.shadow}
            strokeWidth="4"
            opacity="0.3"
          />

          {/* Collar Inner Cavity & Thick Ribbing */}
          <path
            d={
              view === 'front'
                ? 'M162 52 C176 92 244 92 258 52 C240 68 180 68 162 52 Z'
                : 'M162 52 C180 68 240 68 258 52 C240 58 180 58 162 52 Z'
            }
            fill={palette.shadow}
            stroke={palette.stroke}
            strokeWidth="1.2"
          />
          <path
            d={
              view === 'front'
                ? 'M156 54 C174 99 246 99 264 54'
                : 'M156 54 C178 74 242 74 264 54'
            }
            fill="none"
            stroke={palette.stroke}
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Double-Needle Sleeve & Hem Stitching */}
          <line
            x1="124"
            y1="376"
            x2="296"
            y2="376"
            stroke={palette.stroke}
            strokeDasharray="2.5 2.5"
            strokeWidth="1"
            opacity="0.75"
          />
        </g>

        {/* Woven Neck Label */}
        {view === 'front' && (
          <g opacity="0.8">
            <rect x="191" y="69" width="38" height="11" rx="1" fill={palette.ink} opacity="0.16" />
            <text
              x="210"
              y="77"
              textAnchor="middle"
              fontSize="5.2"
              fontWeight="800"
              letterSpacing="1.2"
              fill={palette.ink}
            >
              TRILL D
            </text>
          </g>
        )}

        {/* Screen-Printed Original Malayalam Artwork */}
        {view === 'front' && artworkStyle === 'minimal' && (
          <g>
            <text
              x="210"
              y="176"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="29"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <line x1="176" y1="190" x2="244" y2="190" stroke={palette.ink} strokeWidth="1.2" opacity="0.35" />
            <text
              x="210"
              y="204"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.78"
              fontSize="6.8"
              letterSpacing="2.4"
              fontWeight="700"
            >
              TR1ILD · TRILL D · {gsm} GSM
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'mood' && (
          <g>
            <text
              x="210"
              y="154"
              textAnchor="middle"
              fill={color === 'Black' ? '#C6E385' : palette.ink}
              fontSize="11.5"
              fontWeight="800"
              letterSpacing="3.2"
            >
              MOOD SERIES
            </text>
            <text
              x="210"
              y="194"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="28"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <line x1="168" y1="210" x2="252" y2="210" stroke={palette.ink} strokeWidth="1.5" opacity="0.45" />
            <text
              x="210"
              y="224"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.8"
              fontSize="7"
              letterSpacing="2.2"
              fontWeight="600"
            >
              TRILL D · WEAR YOUR VIBE
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'duo' && (
          <g>
            <text
              x="210"
              y="178"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="29"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <text
              x="210"
              y="201"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.75"
              fontSize="7"
              letterSpacing="2.6"
              fontWeight="700"
            >
              നീയും ഞാനും · TRILL D
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'name' && (
          <g>
            <text
              x="210"
              y="178"
              textAnchor="middle"
              fill={palette.ink}
              fontSize={displayScript.length > 9 ? '21' : '28'}
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <line x1="175" y1="191" x2="245" y2="191" stroke={palette.ink} strokeWidth="1" opacity="0.35" />
            <text
              x="210"
              y="204"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.78"
              fontSize="6.5"
              letterSpacing="2.2"
              fontWeight="700"
            >
              മലയാളം പേര് · TRILL D
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'retro-chaya' && (
          <g>
            <path
              d="M194 136 L226 136 L222 175 L198 175 Z"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2.2"
            />
            <path d="M196 149 L224 149" stroke={palette.ink} strokeWidth="1.4" opacity="0.65" />
            <path d="M204 126 C204 119 209 119 209 113" stroke={palette.ink} strokeWidth="1.6" fill="none" />
            <path d="M214 127 C214 121 218 121 218 115" stroke={palette.ink} strokeWidth="1.6" fill="none" />
            <text
              x="210"
              y="207"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="24"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <text
              x="210"
              y="223"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.78"
              fontSize="7"
              letterSpacing="2.3"
              fontWeight="700"
            >
              RETRO KERALA · TRILL D
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'retro-kayal' && (
          <g>
            <path
              d="M172 164 Q210 154 248 164 L238 176 L182 176 Z"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2.2"
            />
            <path d="M188 162 Q210 132 232 162" fill="none" stroke={palette.ink} strokeWidth="2.2" />
            <path
              d="M166 184 Q188 180 210 184 T254 184"
              fill="none"
              stroke={palette.ink}
              strokeWidth="1.4"
              opacity="0.65"
            />
            <text
              x="210"
              y="214"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="24"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <text
              x="210"
              y="230"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.78"
              fontSize="7"
              letterSpacing="2.3"
              fontWeight="700"
            >
              കേരളം · TRILL D
            </text>
          </g>
        )}

        {view === 'front' && artworkStyle === 'retro-auto' && (
          <g>
            <circle cx="210" cy="156" r="24" fill="none" stroke={palette.ink} strokeWidth="2" />
            <path
              d="M196 164 L196 149 L214 149 L224 159 L224 164 Z"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2"
            />
            <circle cx="202" cy="166" r="3" fill={palette.ink} />
            <circle cx="219" cy="166" r="3" fill={palette.ink} />
            <text
              x="210"
              y="205"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="21"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <text
              x="210"
              y="221"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.78"
              fontSize="7"
              letterSpacing="2.3"
              fontWeight="700"
            >
              കൊച്ചി · TRILL D
            </text>
          </g>
        )}

        {/* Back Print */}
        {view === 'back' && (
          <g>
            <text
              x="210"
              y="148"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.8"
              fontSize="8"
              letterSpacing="3"
              fontWeight="700"
            >
              TR1ILD · TRILL D STUDIO
            </text>
            <text
              x="210"
              y="194"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="30"
              fontWeight="800"
              className="font-malayalam"
            >
              {displayScript}
            </text>
            <text
              x="210"
              y="218"
              textAnchor="middle"
              fill={palette.ink}
              opacity="0.75"
              fontSize="7.5"
              letterSpacing="1.8"
              fontWeight="700"
            >
              മലയാളം സ്ട്രീറ്റ്‌വെയർ · KERALA
            </text>
          </g>
        )}
      </motion.svg>
    </div>
  );
};
