import type { EditorialArtVariant } from '../types/moodboard';
import { SparkleStar } from './Icons';

interface EditorialPinArtProps {
  variant: EditorialArtVariant;
  className?: string;
}

export function EditorialMiniThumb({ variant }: { variant: EditorialArtVariant }) {
  switch (variant) {
    case 'nail-art':
      return (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #fff0f6 0%, #f1e4ff 100%)' }}
        >
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path d="M18 4 C24 12, 25 24, 18 32 C11 24, 12 12, 18 4 Z" fill="#ffd9e8" stroke="#c86c90" strokeWidth="1.4" />
            <circle cx="18" cy="19" r="2.6" fill="#fffdf9" stroke="#d594b0" strokeWidth="1" />
          </svg>
        </div>
      );
    case 'ribbon-study':
      return (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #ffe3ee 0%, #f5eaff 100%)' }}
        >
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path d="M17 18 C11 10, 4 12, 6 19 C7 23, 13 21, 17 19 Z" fill="#f7a8c4" stroke="#c6688a" strokeWidth="1.3" />
            <path d="M19 18 C25 10, 32 12, 30 19 C29 23, 23 21, 19 19 Z" fill="#f7a8c4" stroke="#c6688a" strokeWidth="1.3" />
            <path d="M16 20 L11 30 M20 20 L25 30" stroke="#c6688a" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="18" cy="18.5" r="2.8" fill="#fffdf9" stroke="#c6688a" strokeWidth="1.2" />
          </svg>
        </div>
      );
    case 'botanical-plate':
      return (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #fff1f5 0%, #e7f2e4 100%)' }}
        >
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path d="M18 31 L18 18" stroke="#7da179" strokeWidth="1.8" strokeLinecap="round" />
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse key={deg} cx="18" cy="11" rx="4.2" ry="6.2" transform={`rotate(${deg} 18 15)`} fill="#ffc6da" stroke="#ec9cb8" strokeWidth="0.9" />
            ))}
            <circle cx="18" cy="15" r="3" fill="#fff0cc" />
          </svg>
        </div>
      );
    case 'tea-menu':
      return (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #fff0e6 0%, #ffe6ef 100%)' }}
        >
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path d="M8 14 H24 V22 C24 26 20.5 28 16 28 C11.5 28 8 26 8 22 Z" fill="#fffdf9" stroke="#c98096" strokeWidth="1.4" />
            <path d="M24 16 C28 16 29 22 24 22" fill="none" stroke="#c98096" strokeWidth="1.4" />
            <path d="M6 29 H26" stroke="#c98096" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M14 9 Q15 6 14 4 M19 9 Q20 6 19 4" stroke="#df9db2" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      );
    case 'palette-swatches':
      return (
        <div className="grid h-full w-full grid-cols-2 grid-rows-2">
          <div style={{ backgroundColor: '#FFE4ED' }} />
          <div style={{ backgroundColor: '#F3E8FF' }} />
          <div style={{ backgroundColor: '#FFEDE1' }} />
          <div style={{ backgroundColor: '#FFFDF9' }} />
        </div>
      );
    case 'lace-monogram':
      return (
        <div
          className="flex h-full w-full items-center justify-center font-display text-xl italic text-[#8e4b6a]"
          style={{ background: 'linear-gradient(135deg, #fffdf9 0%, #ffeef5 55%, #f3e8ff 100%)' }}
        >
          S
        </div>
      );
    case 'poetic-note':
      return (
        <div
          className="flex h-full w-full items-center justify-center font-display text-2xl italic text-[#b06986]"
          style={{ background: 'linear-gradient(135deg, #fffdf9 0%, #ffeef5 100%)' }}
        >
          “”
        </div>
      );
    case 'cloud-affirmation':
    default:
      return (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #f3e8ff 0%, #ffe4ed 55%, #ffede1 100%)' }}
        >
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path
              d="M9 24 C5 24 4 19 8 17 C8 12 15 10 19 14 C23 9 30 12 30 17 C33 18 33 24 28 24 Z"
              fill="#fffdf9"
              stroke="#d6b4e6"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      );
  }
}

export function EditorialPinArt({ variant, className = '' }: EditorialPinArtProps) {
  switch (variant) {
    case 'nail-art':
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-5 ${className}`}
          style={{
            background:
              'radial-gradient(circle at 25% 18%, #ffffff 0%, #fff0f6 44%, #f2e5ff 100%)',
          }}
        >
          <div className="flex w-full items-center justify-between text-[11px] font-medium tracking-wider text-[#8c5a72]">
            <span>Salon Note 08</span>
            <SparkleStar className="h-3.5 w-3.5 text-[#d79ab5]" />
          </div>

          <svg viewBox="0 0 220 190" className="my-2 w-full max-w-[200px]" aria-hidden="true">
            <defs>
              <linearGradient id="nailPearl" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fffdf9" />
                <stop offset="48%" stopColor="#ffdbe9" />
                <stop offset="100%" stopColor="#e8d4ff" />
              </linearGradient>
              <linearGradient id="nailTip" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#ffeaf2" stopOpacity="0.7" />
              </linearGradient>
              <filter id="nailGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#c87b9c" floodOpacity="0.22" />
              </filter>
            </defs>

            {/* 4 sculpted almond press-on nails displayed like a luxury lookbook */}
            {[
              { x: 26, y: 42, r: -10, hasBow: false, pearl: true },
              { x: 74, y: 24, r: -3, hasBow: true, pearl: false },
              { x: 122, y: 26, r: 4, hasBow: false, pearl: true },
              { x: 168, y: 48, r: 12, hasBow: true, pearl: false },
            ].map((nail, i) => (
              <g key={i} transform={`translate(${nail.x}, ${nail.y}) rotate(${nail.r})`} filter="url(#nailGlow)">
                <path
                  d="M0 100 C-14 78, -16 34, 0 4 C16 34, 14 78, 0 100 Z"
                  fill="url(#nailPearl)"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                />
                {/* French pearl tip */}
                <path
                  d="M-9 26 Q0 35 9 26 Q6 12 0 4 Q-6 12 -9 26 Z"
                  fill="url(#nailTip)"
                />
                {/* Iridescent highlight streak */}
                <path
                  d="M-5 36 C-7 52, -6 66, -3 78"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                {nail.hasBow && (
                  <g transform="translate(0, 56) scale(0.75)">
                    <path d="M0 0 C-7 -6, -13 -1, -9 4 C-6 6, -2 2, 0 0 Z" fill="#f7a8c4" stroke="#c8688c" strokeWidth="1" />
                    <path d="M0 0 C7 -6, 13 -1, 9 4 C6 6, 2 2, 0 0 Z" fill="#f7a8c4" stroke="#c8688c" strokeWidth="1" />
                    <path d="M-1 1 L-5 11 M1 1 L5 11" stroke="#c8688c" strokeWidth="1.2" strokeLinecap="round" />
                    <circle cx="0" cy="0" r="2.2" fill="#fffdf9" stroke="#c8688c" strokeWidth="0.9" />
                  </g>
                )}
                {nail.pearl && (
                  <g>
                    <circle cx="0" cy="54" r="3.8" fill="#fffdf9" stroke="#e4b8ca" strokeWidth="0.9" />
                    <circle cx="-1.1" cy="52.8" r="1.2" fill="#ffffff" />
                    <circle cx="0" cy="64" r="1.9" fill="#fffdf9" opacity="0.9" />
                  </g>
                )}
              </g>
            ))}

            {/* Soft pearl arc baseline */}
            <path d="M22 162 Q110 176 198 162" stroke="#d9a6be" strokeWidth="1" fill="none" strokeDasharray="3 5" />
          </svg>

          <div className="text-center">
            <p className="font-display text-lg font-medium leading-snug text-[#462334]">
              Milky Glaze &amp; Dew Pearls
            </p>
            <p className="mt-1 text-[11px] text-[#7c5266]">
              Sheer rose gel · micro bow charms
            </p>
          </div>
        </div>
      );

    case 'poetic-note':
      return (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-6 ${className}`}
          style={{
            background:
              'linear-gradient(155deg, #fffdf9 0%, #fff2f6 62%, #f8eeff 100%)',
          }}
        >
          <div className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#e7c5d3]/70" />
          <div className="relative flex items-center justify-between text-[11px] text-[#9b667d]">
            <span>Note · II</span>
            <SparkleStar className="h-3 w-3 text-[#d59db6]" />
          </div>

          <div className="relative my-auto py-4 text-center">
            <p className="font-display text-[24px] italic leading-[1.35] text-[#452333]">
              “Softness is a quiet garden kept for the days you need to bloom.”
            </p>
            <div className="mx-auto mt-4 flex w-24 items-center justify-center gap-2 text-[#cf8fa8]">
              <span className="h-px flex-1 bg-[#e5bccb]" />
              <span className="text-xs">✦</span>
              <span className="h-px flex-1 bg-[#e5bccb]" />
            </div>
          </div>

          <p className="relative text-center text-[11px] tracking-wide text-[#8b5d72]">
            Kept in silk ribbon &amp; morning light
          </p>
        </div>
      );

    case 'botanical-plate':
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-5 ${className}`}
          style={{
            background:
              'radial-gradient(circle at 50% 30%, #fffdf9 0%, #fff1f5 52%, #edf5eb 100%)',
          }}
        >
          <div className="flex w-full items-center justify-between text-[11px] text-[#7c616a]">
            <span className="italic font-display">Plate VII</span>
            <span>Paeonia lactiflora</span>
          </div>

          <svg viewBox="0 0 200 220" className="my-1 w-full max-w-[185px]" aria-hidden="true">
            {/* Botanical stems */}
            <path d="M100 205 C96 155, 102 120, 100 84" stroke="#7ea07b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M98 164 C74 148, 56 150, 42 132" stroke="#7ea07b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M101 148 C126 132, 146 132, 160 116" stroke="#7ea07b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Soft sage leaves */}
            <path d="M68 148 C56 134, 40 130, 32 136 C44 148, 58 154, 68 148 Z" fill="#bcd3b7" opacity="0.88" />
            <path d="M132 132 C142 118, 158 112, 168 118 C156 132, 142 138, 132 132 Z" fill="#b3cca9" opacity="0.88" />
            <path d="M92 178 C72 176, 60 186, 54 198 C72 198, 86 190, 92 178 Z" fill="#c7dcc2" opacity="0.82" />
            <path d="M108 176 C128 174, 142 184, 148 196 C130 196, 114 188, 108 176 Z" fill="#c7dcc2" opacity="0.82" />

            {/* Layered blush peony bloom */}
            <g transform="translate(100, 76)">
              {[0, 52, 104, 156, 208, 260, 312].map((deg, idx) => (
                <ellipse
                  key={idx}
                  cx="0"
                  cy="-28"
                  rx="22"
                  ry="30"
                  transform={`rotate(${deg})`}
                  fill={idx % 2 === 0 ? '#ffd2e1' : '#ffe6ef'}
                  stroke="#f4b1c7"
                  strokeWidth="0.9"
                  opacity="0.9"
                />
              ))}
              {[24, 84, 144, 204, 264, 324].map((deg, idx) => (
                <ellipse
                  key={`inner-${idx}`}
                  cx="0"
                  cy="-15"
                  rx="14"
                  ry="19"
                  transform={`rotate(${deg})`}
                  fill="#ffbfd4"
                  opacity="0.82"
                />
              ))}
              <circle cx="0" cy="0" r="10" fill="#fff2d6" opacity="0.95" />
              <circle cx="-3" cy="-2" r="2" fill="#e2b46a" opacity="0.85" />
              <circle cx="4" cy="-3" r="1.7" fill="#e2b46a" opacity="0.8" />
              <circle cx="1" cy="4" r="1.8" fill="#e2b46a" opacity="0.85" />
            </g>

            {/* Small side bud */}
            <g transform="translate(46, 118) rotate(-28)">
              <path d="M0 16 C-9 6, -7 -8, 0 -14 C7 -8, 9 6, 0 16 Z" fill="#ffcade" stroke="#eaa4bc" strokeWidth="0.8" />
              <path d="M-8 10 Q0 18 8 10" stroke="#7ea07b" strokeWidth="2" fill="none" />
            </g>
          </svg>

          <div className="text-center">
            <p className="font-display text-lg font-medium text-[#462334]">Heirloom Blush Peony</p>
            <p className="mt-0.5 text-[11px] text-[#7c5c66]">Garden conservatory folio</p>
          </div>
        </div>
      );

    case 'tea-menu':
      return (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-5 ${className}`}
          style={{
            background:
              'linear-gradient(160deg, #fffdf9 0%, #fff0e6 50%, #ffe6ef 100%)',
          }}
        >
          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-[#dfb5c4]" />
          <div className="relative text-center pt-1">
            <p className="text-[11px] tracking-[0.18em] text-[#9b6678] uppercase">Salon de Thé</p>
            <p className="font-display mt-1 text-xl font-medium text-[#452333]">
              Afternoon Douceurs
            </p>
            <div className="mx-auto mt-2 h-px w-16 bg-[#e6bccb]" />
          </div>

          <ul className="relative my-3 space-y-2.5 px-2 text-center text-[12px] text-[#5d3748]">
            <li>
              <p className="font-display text-sm italic text-[#452333]">Rose-Vanilla Madeleine</p>
              <p className="text-[11px] text-[#8d6173]">pearl sugar glaze · petal dust</p>
            </li>
            <li>
              <p className="font-display text-sm italic text-[#452333]">Wild Strawberry Tart</p>
              <p className="text-[11px] text-[#8d6173]">whipped chantilly · crisp sable</p>
            </li>
            <li>
              <p className="font-display text-sm italic text-[#452333]">Iced Jasmine Milk Tea</p>
              <p className="text-[11px] text-[#8d6173]">orange blossom honey · foam</p>
            </li>
          </ul>

          <div className="relative pb-1 text-center text-[11px] text-[#99687a]">
            Served daily · Three until Five
          </div>
        </div>
      );

    case 'palette-swatches':
      return (
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-5 ${className}`}
          style={{
            background:
              'linear-gradient(145deg, #fffdf9 0%, #fff2f6 52%, #f4eaff 100%)',
          }}
        >
          <div className="flex items-center justify-between text-[11px] text-[#865c72]">
            <span>Palette Study</span>
            <SparkleStar className="h-3.5 w-3.5 text-[#d19cc8]" />
          </div>

          <div className="my-3 grid grid-cols-2 gap-3">
            {[
              { name: 'Petal Milk', hex: '#FFE4ED', bg: '#FFE4ED' },
              { name: 'Lilac Veil', hex: '#F3E8FF', bg: '#F3E8FF' },
              { name: 'Peach Silk', hex: '#FFEDE1', bg: '#FFEDE1' },
              { name: 'Chantilly', hex: '#FFFDF9', bg: '#FFFDF9' },
            ].map((swatch) => (
              <div
                key={swatch.name}
                className="flex flex-col items-center rounded-2xl border border-white/90 bg-white/60 p-2.5 shadow-sm"
              >
                <div
                  className="h-14 w-full rounded-xl border border-white shadow-inner"
                  style={{ backgroundColor: swatch.bg }}
                />
                <span className="mt-1.5 text-[11px] font-medium text-[#4a2638]">{swatch.name}</span>
                <span className="font-mono text-[10px] tabular-nums text-[#8e6478]">{swatch.hex}</span>
              </div>
            ))}
          </div>

          <p className="text-center font-display text-sm italic text-[#5c3649]">
            Soft harmony for sunlit interiors
          </p>
        </div>
      );

    case 'lace-monogram':
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-6 ${className}`}
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #fffdf9 0%, #fff0f5 58%, #f3e8ff 100%)',
          }}
        >
          {/* Scalloped lace inner border */}
          <svg
            viewBox="0 0 220 260"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect
              x="12"
              y="12"
              width="196"
              height="236"
              rx="22"
              fill="none"
              stroke="#dfb8c9"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <ellipse cx="110" cy="130" rx="70" ry="88" fill="none" stroke="#e8c8d6" strokeWidth="1.2" />
            <ellipse cx="110" cy="130" rx="64" ry="82" fill="none" stroke="#e2d1f3" strokeWidth="1" strokeDasharray="2 4" />
          </svg>

          <div className="relative text-[11px] tracking-[0.2em] text-[#9b6a80] uppercase">
            Maison Serein
          </div>

          <div className="relative flex flex-col items-center">
            <span className="font-display text-7xl italic font-normal text-[#8e4b6a] drop-shadow-sm">
              S
            </span>
            <span className="mt-1 text-xs tracking-widest text-[#b67d96]">✦ ✦ ✦</span>
          </div>

          <div className="relative text-center">
            <p className="font-display text-sm text-[#4a2638]">Chantilly Lace Crest</p>
            <p className="mt-0.5 text-[11px] text-[#8d6175]">Vintage heirloom trim</p>
          </div>
        </div>
      );

    case 'ribbon-study':
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-5 ${className}`}
          style={{
            background:
              'linear-gradient(155deg, #fff5f9 0%, #ffe1ec 58%, #f5eaff 100%)',
          }}
        >
          <div className="flex w-full items-center justify-between text-[11px] text-[#8c546e]">
            <span>Archive No. 04</span>
            <span>Satin Silk</span>
          </div>

          <svg viewBox="0 0 200 180" className="my-2 w-full max-w-[190px]" aria-hidden="true">
            {[
              { y: 36, color: '#f6b3ca', stroke: '#cc6f90', scale: 0.92 },
              { y: 92, color: '#e3c7fa', stroke: '#9f76c4', scale: 1.04 },
              { y: 146, color: '#ffd3c4', stroke: '#c98470', scale: 0.88 },
            ].map((bow, idx) => (
              <g key={idx} transform={`translate(100, ${bow.y}) scale(${bow.scale})`}>
                <path d="M-4 4 C-18 18, -32 24, -40 30 C-30 28, -18 22, -4 6" fill={bow.color} opacity="0.86" />
                <path d="M4 4 C18 18, 32 24, 40 30 C30 28, 18 22, 4 6" fill={bow.color} opacity="0.86" />
                <path
                  d="M-3 0 C-18 -20, -48 -18, -46 2 C-44 18, -16 14, -3 2 Z"
                  fill={bow.color}
                  stroke={bow.stroke}
                  strokeWidth="1.2"
                />
                <path
                  d="M3 0 C18 -20, 48 -18, 46 2 C44 18, 16 14, 3 2 Z"
                  fill={bow.color}
                  stroke={bow.stroke}
                  strokeWidth="1.2"
                />
                <ellipse cx="0" cy="1" rx="7" ry="6.5" fill="#fffdf9" stroke={bow.stroke} strokeWidth="1.2" />
                <circle cx="-2" cy="-1" r="2" fill={bow.color} opacity="0.65" />
              </g>
            ))}
          </svg>

          <p className="text-center font-display text-base font-medium text-[#462334]">
            Heirloom Ribbon Knots
          </p>
        </div>
      );

    case 'cloud-affirmation':
    default:
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-6 ${className}`}
          style={{
            background:
              'radial-gradient(circle at 20% 20%, #ffffff 0%, #f3e8ff 38%, #ffe4ed 75%, #ffede1 100%)',
          }}
        >
          <div className="flex w-full items-center justify-between text-[11px] text-[#7c5686]">
            <span>Dusk Keepsake</span>
            <SparkleStar className="h-3.5 w-3.5 text-[#c79de0]" />
          </div>

          <div className="relative flex flex-col items-center py-4 text-center">
            <svg viewBox="0 0 120 72" className="mb-3 w-28" aria-hidden="true">
              <path
                d="M28 54 C14 54, 10 38, 22 32 C22 18, 42 12, 54 22 C66 8, 92 14, 94 30 C108 32, 110 54, 92 54 Z"
                fill="#fffdf9"
                fillOpacity="0.9"
                stroke="#e8cfe6"
                strokeWidth="1.2"
              />
              <circle cx="48" cy="12" r="2.2" fill="#e5b8dc" />
              <circle cx="88" cy="10" r="1.8" fill="#f3c5d4" />
              <path d="M26 14 L27.6 18 L31.6 19.6 L27.6 21.2 L26 25.2 L24.4 21.2 L20.4 19.6 L24.4 18 Z" fill="#d9b4f0" />
            </svg>
            <p className="font-display text-xl italic leading-snug text-[#462543]">
              Floating above the hurry, softly toward wonder.
            </p>
          </div>

          <p className="text-[11px] text-[#7e5880]">Lilac mist · warm starlight</p>
        </div>
      );
  }
}
