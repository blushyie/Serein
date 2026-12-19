import { forwardRef, type MouseEvent } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';

export interface LiquidButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode;
  /** Disable spring squish if needed for nested icon micro-controls */
  subtle?: boolean;
}

/**
 * Frosted rounded-full liquid button powered by Framer Motion springs:
 * - Hover: squishes wide (scaleX 1.07, scaleY 0.94) with a spring bounce
 * - Press: squashes tall (scaleX 0.93, scaleY 1.07)
 * - Cursor glow: pearly pink-lilac radial sheen follows pointer inside the button
 */
export const LiquidButton = forwardRef<HTMLButtonElement, LiquidButtonProps>(
  function LiquidButton(
    { className = '', onMouseMove, onMouseLeave, subtle = false, children, disabled, ...rest },
    ref
  ) {
    const prefersReduced = useReducedMotion();

    const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
      if (!prefersReduced) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        e.currentTarget.style.setProperty('--glow-x', `${x.toFixed(1)}%`);
        e.currentTarget.style.setProperty('--glow-y', `${y.toFixed(1)}%`);
      }
      onMouseMove?.(e);
    };

    const handleMouseLeave = (e: MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.removeProperty('--glow-x');
      e.currentTarget.style.removeProperty('--glow-y');
      onMouseLeave?.(e);
    };

    const hoverAnim =
      prefersReduced || disabled
        ? undefined
        : subtle
          ? { scaleX: 1.04, scaleY: 0.96 }
          : { scaleX: 1.07, scaleY: 0.94 };

    const tapAnim =
      prefersReduced || disabled
        ? undefined
        : subtle
          ? { scaleX: 0.95, scaleY: 1.05 }
          : { scaleX: 0.92, scaleY: 1.08 };

    return (
      <motion.button
        ref={ref}
        disabled={disabled}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={hoverAnim}
        whileTap={tapAnim}
        transition={{
          type: 'spring',
          stiffness: 460,
          damping: 15,
          mass: 0.55,
        }}
        className={`liquid-glow-surface ${className}`}
        {...rest}
      >
        {children}
      </motion.button>
    );
  }
);
