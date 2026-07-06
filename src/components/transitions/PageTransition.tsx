// ===== Page Transition Wrapper =====
//
// Wraps React Router route changes with smooth slide transitions.
// Slides left when navigating forward, right when going back.
// Uses AnimatePresence + Framer Motion for enter/exit animations.

import { type ReactNode, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

interface PageTransitionProps {
  children: ReactNode;
}

// Track navigation direction by comparing pathname depth
function useNavigationDirection(): number {
  const location = useLocation();
  const prevDepth = useRef(location.pathname.split('/').length);

  const currentDepth = location.pathname.split('/').length;
  // Deeper = navigating forward (slide left), shallower = going back (slide right)
  const direction = currentDepth >= prevDepth.current ? 1 : -1;
  prevDepth.current = currentDepth;

  return direction;
}

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -120 : 120,
    opacity: 0,
  }),
};

export default function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const direction = useNavigationDirection();

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={location.pathname}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          x: { type: 'spring', stiffness: 300, damping: 30 },
          opacity: { duration: 0.2 },
        }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
