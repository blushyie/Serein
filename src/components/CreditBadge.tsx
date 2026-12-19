import { motion, useReducedMotion } from 'framer-motion';

/**
 * Tiny frosted-glass attribution pill pinned to the bottom-right corner on
 * tablet/desktop and neatly tucked just above the floating dock on mobile so
 * it never collides with the navigation dock or blocks moodboard interactions.
 */
export function CreditBadge() {
  const prefersReduced = useReducedMotion();

  return (
    <motion.a
      href="https://github.com/blushyie"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made with love by Ankita Gupta — opens GitHub profile in a new tab"
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={prefersReduced ? undefined : { y: -2, scale: 1.03 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={
        prefersReduced
          ? { duration: 0.01 }
          : {
              opacity: { duration: 0.55, delay: 0.25, ease: 'easeOut' },
              y: { type: 'spring', stiffness: 360, damping: 24 },
              scale: { type: 'spring', stiffness: 420, damping: 22 },
            }
      }
      className="fixed bottom-[86px] right-3 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f2c8d8]/90 bg-[#fffdf9]/76 px-3 py-1.5 text-[10.5px] font-medium tracking-[0.01em] text-[#6d3d54] shadow-[0_6px_18px_-8px_rgba(182,98,134,0.3)] backdrop-blur-md transition-[background-color,border-color,box-shadow,color] duration-250 hover:border-[#e7a2be] hover:bg-[#fffdf9]/92 hover:text-[#4e2338] hover:shadow-[0_10px_24px_-6px_rgba(224,118,162,0.46),0_0_14px_rgba(246,184,212,0.52)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/75 sm:text-[11px] md:bottom-5 md:right-5"
    >
      <span
        aria-hidden="true"
        className="text-[11px] leading-none text-[#d87ea8] drop-shadow-[0_0_6px_rgba(244,158,196,0.55)]"
      >
        ✦
      </span>
      <span>Made with ♡ by Ankita Gupta</span>
    </motion.a>
  );
}
