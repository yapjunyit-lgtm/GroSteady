import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  action?: React.ReactNode;
}

export default function Header({ title, subtitle, showBack, action }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="pt-12 px-5 pb-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 rounded-full bg-surface-1000 flex items-center justify-center hover:bg-surface-2000 transition-colors"
          >
            <ArrowLeft size={18} className="text-surface-900" />
          </button>
        )}
        <div>
          <h1 className="text-surface-900 text-xl font-bold leading-tight">{title}</h1>
          {subtitle && (
            <p className="text-surface-600 text-xs mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </header>
  );
}
