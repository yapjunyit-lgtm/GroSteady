import { type ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { useSound } from '../../hooks/useSound';

type SoundType = 'click' | 'quantum' | 'success' | 'transition' | 'none';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'quantum';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  sound?: SoundType;
}

const SOUND_MAP: Record<string, SoundType> = {
  primary: 'click',
  secondary: 'click',
  outline: 'click',
  ghost: 'click',
  quantum: 'quantum',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  className = '',
  sound,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const { playClick, playQuantum, playSuccess, playTransition } = useSound();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const s = sound ?? SOUND_MAP[variant] ?? 'click';
    if (s === 'quantum') playQuantum();
    else if (s === 'success') playSuccess();
    else if (s === 'transition') playTransition();
    else if (s === 'click') playClick();
    // 'none' = no sound
    onClick?.(e);
  };

  const base =
    'inline-flex items-center justify-center font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<string, string> = {
    primary:
      'bg-gro-600 hover:bg-gro-500 text-white shadow-md shadow-gro-200/50',
    secondary:
      'bg-surface-1000 hover:bg-surface-2000 text-surface-900',
    outline:
      'border border-surface-200 hover:border-surface-200 text-surface-900 bg-transparent',
    ghost: 'hover:bg-surface-1000 text-surface-700',
    quantum:
      'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-200/50 quantum-glow',
  };

  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3.5 text-base gap-2.5 rounded-2xl',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      onClick={handleClick}
      {...(props as any)}
    >
      {loading && (
        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      {children}
    </motion.button>
  );
}
