// ===== Phase Transition Wrapper =====
//
// Used by StoreOptimizer to animate between phases
// (idle → formulating → annealing → results).
//
// Provides fade + scale transitions with staggered children support.

import { type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PhaseTransitionProps {
  phase: string;
  children: ReactNode;
  direction?: 'forward' | 'backward';
}

const variants = {
  enter: {
    opacity: 0,
    scale: 0.96,
    y: 12,
  },
  center: {
    opacity: 1,
    scale: 1,
    y: 0,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -12,
  },
};

export default function PhaseTransition({
  phase,
  children,
}: PhaseTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phase}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          duration: 0.35,
          ease: [0.25, 0.46, 0.45, 0.94], // ease-out quad
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ===== Stagger Container =====
// Wraps children and staggers their entrance by `staggerDelay` seconds.

interface StaggerContainerProps {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function StaggerContainer({
  children,
  staggerDelay = 0.06,
  className,
}: StaggerContainerProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: staggerDelay },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className={className}
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <motion.div key={i} variants={item}>
              {child}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
}

// ===== Scale on Press Hook =====
// Returns Framer Motion props for a subtle press-down effect.

export const pressAnimation = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.97 },
  transition: { type: 'spring', stiffness: 400, damping: 17 },
};
