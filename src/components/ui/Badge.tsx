interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'quantum' | 'default';
  size?: 'sm' | 'md';
}

export default function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  const variants = {
    default: 'bg-surface-1000 text-surface-700',
    success: 'bg-gro-100 text-gro-600',
    warning: 'bg-earth-500/20 text-earth-600',
    danger: 'bg-red-500/20 text-red-600',
    info: 'bg-blue-100 text-blue-600',
    quantum: 'bg-purple-100 text-purple-600',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-3 py-1 text-xs',
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
