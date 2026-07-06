interface ChipFilterProps {
  options: { key: string; label: string; icon?: string }[];
  selected: string;
  onChange: (key: string) => void;
}

export default function ChipFilter({ options, selected, onChange }: ChipFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {options.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
            selected === opt.key
              ? 'bg-gro-600 text-white shadow-md shadow-gro-600/20'
              : 'bg-surface-1000 text-surface-600 hover:bg-surface-2000 hover:text-gray-200'
          }`}
        >
          {opt.icon && <span className="text-sm">{opt.icon}</span>}
          {opt.label}
        </button>
      ))}
    </div>
  );
}
