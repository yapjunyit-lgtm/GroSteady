import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'elevated' | 'glass' | 'quantum';
  padding?: 'sm' | 'md' | 'lg';
}

export default function Card({
  children,
  className = '',
  onClick,
  variant = 'default',
  padding = 'md',
}: CardProps) {
  const variants: Record<string, string> = {
    default: 'bg-white border border-surface-200',
    elevated: 'bg-white border border-surface-200 shadow-lg',
    glass: 'bg-surface-1000 backdrop-blur-xl border border-surface-200',
    quantum:
      'bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-300 quantum-glow',
  };

  const paddings: Record<string, string> = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  const classes = `rounded-2xl ${variants[variant]} ${paddings[padding]} ${className}`;

  if (onClick) {
    return (
      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className={`${classes} cursor-pointer`}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={classes}>{children}</div>;
}
