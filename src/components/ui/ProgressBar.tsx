interface ProgressBarProps {
  value: number;
  max?: number;
  color?: 'green' | 'purple' | 'amber' | 'red' | 'blue';
  size?: 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  color = 'green',
  size = 'sm',
  showLabel,
  label,
}: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);

  const colors = {
    green: 'bg-gro-500',
    purple: 'bg-purple-500',
    amber: 'bg-earth-500',
    red: 'bg-red-500',
    blue: 'bg-blue-500',
  };

  const bgColors = {
    green: 'bg-gro-100',
    purple: 'bg-purple-100',
    amber: 'bg-earth-500/20',
    red: 'bg-red-500/20',
    blue: 'bg-blue-100',
  };

  const heights = { sm: 'h-1.5', md: 'h-2.5' };

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-surface-600">{label}</span>}
          {showLabel && <span className="text-xs text-surface-600">{Math.round(pct)}%</span>}
        </div>
      )}
      <div className={`w-full ${heights[size]} rounded-full ${bgColors[color]}`}>
        <div
          className={`${heights[size]} rounded-full ${colors[color]} transition-all duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
