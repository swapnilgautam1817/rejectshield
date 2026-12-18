import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useApp } from '../context/AppContext';

export default function MagneticButton({
  children,
  className = '',
  style,
  onClick,
  type = 'button',
  disabled = false,
  strength = 0.22,
  ariaLabel,
}) {
  const { reduceMotion } = useApp();
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handlePointerMove = (e) => {
    if (reduceMotion || disabled || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set(Math.max(-10, Math.min(10, offsetX * strength)));
    y.set(Math.max(-8, Math.min(8, offsetY * strength)));
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      whileTap={reduceMotion || disabled ? undefined : { scale: 0.98 }}
      style={{
        x: reduceMotion ? 0 : springX,
        y: reduceMotion ? 0 : springY,
        ...style,
      }}
      className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] font-semibold transition-colors duration-[var(--rs-dur-fast)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </motion.button>
  );
}
