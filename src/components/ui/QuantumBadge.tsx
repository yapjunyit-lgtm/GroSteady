import { Atom } from 'lucide-react';

interface QuantumBadgeProps {
  size?: 'sm' | 'md';
}

export default function QuantumBadge({ size = 'sm' }: QuantumBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border border-purple-300 text-purple-700 font-semibold ${
        size === 'sm' ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-1.5 text-xs'
      }`}
    >
      <Atom size={size === 'sm' ? 12 : 14} className="animate-pulse-slow text-purple-400" />
      Quantum-Powered
    </span>
  );
}
