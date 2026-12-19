import type { StickerKind } from '../types/moodboard';

export const STICKER_OPTIONS: Array<{ kind: StickerKind; label: string }> = [
  { kind: 'bow', label: 'Satin Bow' },
  { kind: 'sparkle', label: 'Sparkles' },
  { kind: 'heart', label: 'Blush Heart' },
  { kind: 'double-heart', label: 'Twin Hearts' },
  { kind: 'blossom', label: 'Blossom' },
  { kind: 'moon', label: 'Crescent' },
];

export function StudioStickerSvg({ kind, className = 'w-14 h-14' }: { kind: StickerKind; className?: string }) {
  switch (kind) {
    case 'bow':
      return (
        <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stBow" x1="4" y1="6" x2="60" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffc5dc" />
              <stop offset="55%" stopColor="#f59bbd" />
              <stop offset="100%" stopColor="#e2a6df" />
            </linearGradient>
          </defs>
          <path d="M29 28C23 36 16 42 12 48C17 47 21 44 25 40L31 30" fill="url(#stBow)" stroke="#c75e88" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M35 28C41 36 48 42 52 48C47 47 43 44 39 40L33 30" fill="url(#stBow)" stroke="#c75e88" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M30 23C24 10 9 5 6 16C3 26 14 33 29 27" fill="url(#stBow)" stroke="#c75e88" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M34 23C40 10 55 5 58 16C61 26 50 33 35 27" fill="url(#stBow)" stroke="#c75e88" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M25 22C20 17 14 16 11 18" stroke="#fffdf9" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <path d="M39 22C44 17 50 16 53 18" stroke="#fffdf9" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="32" cy="24.5" rx="6" ry="5.5" fill="#fffdf9" stroke="#c75e88" strokeWidth="1.8" />
          <circle cx="30.2" cy="22.8" r="1.8" fill="#ffd2e4" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stSpark" x1="10" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffe5ef" />
              <stop offset="50%" stopColor="#e8b8ff" />
              <stop offset="100%" stopColor="#ffd7b5" />
            </linearGradient>
          </defs>
          <path d="M30 4C31.5 21 38 27.5 54 29C38 30.5 31.5 37 30 54C28.5 37 22 30.5 6 29C22 27.5 28.5 21 30 4Z" fill="url(#stSpark)" stroke="#b576c4" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M50 40C50.7 45.8 53.2 48.3 59 49C53.2 49.7 50.7 52.2 50 58C49.3 52.2 46.8 49.7 41 49C46.8 48.3 49.3 45.8 50 40Z" fill="#ffd0e2" stroke="#c86b95" strokeWidth="1.2" />
          <circle cx="13" cy="49" r="3" fill="#fff4d6" stroke="#d49e6a" strokeWidth="1.1" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 58" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stHeart" x1="10" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffd2e4" />
              <stop offset="52%" stopColor="#f28eb4" />
              <stop offset="100%" stopColor="#df9ad8" />
            </linearGradient>
          </defs>
          <path d="M32 52C32 52 8 36 8 19.5C8 11.4 14.4 6 21.5 6C26 6 29.8 8.4 32 12.2C34.2 8.4 38 6 42.5 6C49.6 6 56 11.4 56 19.5C56 36 32 52 32 52Z" fill="url(#stHeart)" stroke="#fffdf9" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M18 18C18 14.5 21 12 24 12" stroke="#fffdf9" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'double-heart':
      return (
        <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
          <path d="M23 44C23 44 6 33 6 21.5C6 16 10.2 12 15.2 12C18.5 12 21.3 13.7 23 16.4C24.7 13.7 27.5 12 30.8 12C35.8 12 40 16 40 21.5C40 33 23 44 23 44Z" fill="#f7a8c8" stroke="#fffdf9" strokeWidth="2.2" />
          <path d="M43 34C43 34 30 25.5 30 17C30 12.8 33.2 9.5 37.2 9.5C39.6 9.5 41.7 10.8 43 12.9C44.3 10.8 46.4 9.5 48.8 9.5C52.8 9.5 56 12.8 56 17C56 25.5 43 34 43 34Z" fill="#e2b5ff" stroke="#fffdf9" strokeWidth="2.2" />
          <circle cx="51" cy="41" r="2.2" fill="#ffd99a" />
          <circle cx="15" cy="45" r="1.8" fill="#ffb8d4" />
        </svg>
      );
    case 'blossom':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <g fill="#ffd2e4" stroke="#d0749a" strokeWidth="1.4">
            <ellipse cx="32" cy="16" rx="9" ry="12" />
            <ellipse cx="47" cy="27" rx="9" ry="12" transform="rotate(72 47 27)" />
            <ellipse cx="41" cy="45" rx="9" ry="12" transform="rotate(144 41 45)" />
            <ellipse cx="23" cy="45" rx="9" ry="12" transform="rotate(-144 23 45)" />
            <ellipse cx="17" cy="27" rx="9" ry="12" transform="rotate(-72 17 27)" />
          </g>
          <circle cx="32" cy="31" r="7" fill="#fff2b8" stroke="#d49b62" strokeWidth="1.4" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="stMoon" x1="12" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff4c9" />
              <stop offset="55%" stopColor="#ffd8ec" />
              <stop offset="100%" stopColor="#d9c2ff" />
            </linearGradient>
          </defs>
          <path d="M42 10C30.4 10 21 19.4 21 31C21 42.6 30.4 52 42 52C44.8 52 47.4 51.5 49.8 50.5C45.3 55.1 39 58 32 58C18.2 58 7 46.8 7 33C7 19.2 18.2 8 32 8C35.6 8 39 8.7 42 10Z" fill="url(#stMoon)" stroke="#b884bf" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M46 18L47.3 22.7L52 24L47.3 25.3L46 30L44.7 25.3L40 24L44.7 22.7L46 18Z" fill="#ffe29c" stroke="#c89262" strokeWidth="0.9" />
        </svg>
      );
  }
}
