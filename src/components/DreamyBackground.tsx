const BUBBLES = [
  { left: '6%', size: 42, delay: '0s', duration: '18s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), rgba(255,212,229,0.34) 65%, transparent)' },
  { left: '16%', size: 26, delay: '-4s', duration: '15s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), rgba(233,213,255,0.32) 65%, transparent)' },
  { left: '28%', size: 34, delay: '-9s', duration: '21s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), rgba(255,232,216,0.34) 65%, transparent)' },
  { left: '42%', size: 22, delay: '-2s', duration: '16s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,220,234,0.36) 65%, transparent)' },
  { left: '58%', size: 38, delay: '-11s', duration: '22s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), rgba(238,218,255,0.3) 65%, transparent)' },
  { left: '72%', size: 28, delay: '-6s', duration: '17s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.88), rgba(255,228,237,0.34) 65%, transparent)' },
  { left: '84%', size: 46, delay: '-14s', duration: '24s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.82), rgba(255,234,220,0.3) 65%, transparent)' },
  { left: '93%', size: 24, delay: '-7s', duration: '19s', bg: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(243,232,255,0.36) 65%, transparent)' },
];

const SPARKLES = [
  { left: '9%', top: '18%', size: 'text-sm', delay: '0s', color: '#e49ebb' },
  { left: '22%', top: '36%', size: 'text-xs', delay: '0.8s', color: '#c8a2e6' },
  { left: '34%', top: '12%', size: 'text-base', delay: '1.6s', color: '#e8a8be' },
  { left: '49%', top: '28%', size: 'text-xs', delay: '0.4s', color: '#e5b7a0' },
  { left: '63%', top: '16%', size: 'text-sm', delay: '1.2s', color: '#c79ee6' },
  { left: '77%', top: '34%', size: 'text-xs', delay: '2.0s', color: '#e69fb9' },
  { left: '89%', top: '20%', size: 'text-base', delay: '0.6s', color: '#d7a8ed' },
  { left: '14%', top: '66%', size: 'text-xs', delay: '1.4s', color: '#e2a3bc' },
  { left: '53%', top: '72%', size: 'text-sm', delay: '0.3s', color: '#cfa5ea' },
  { left: '82%', top: '64%', size: 'text-xs', delay: '1.8s', color: '#e8b6a2' },
];

export function DreamyBackground() {
  return (
    <div
      data-testid="dreamy-bg-layer"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {BUBBLES.map((b, i) => (
        <span
          key={`bubble-${i}`}
          className="dreamy-bubble absolute -bottom-16 rounded-full border border-white/60"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            background: b.bg,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        />
      ))}

      {SPARKLES.map((s, i) => (
        <span
          key={`sparkle-${i}`}
          className={`dreamy-sparkle absolute select-none ${s.size}`}
          style={{
            left: s.left,
            top: s.top,
            color: s.color,
            animationDelay: s.delay,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
