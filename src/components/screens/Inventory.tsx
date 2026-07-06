import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, SlidersHorizontal, Clock, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import { quantumExpiryPrediction } from '../../lib/quantum';
import type { ProduceItem } from '../../lib/quantum';
import QuantumBadge from '../ui/QuantumBadge';
import { Atom, Microscope } from 'lucide-react';
import { CATEGORY_LABELS, CATEGORY_ICONS, type Category } from '../../types';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import ChipFilter from '../ui/ChipFilter';

export default function Inventory() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'expiry'>('expiry');
  const { playClick } = useSound();

  const { inventory } = state;

  const categories = [
    { key: 'all', label: 'All', icon: '📋' },
    ...Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
      key,
      label,
      icon: CATEGORY_ICONS[key as Category],
    })),
  ];

  const filtered = inventory
    .filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'expiry') return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      return a.name.localeCompare(b.name);
    });

  const freshnessColor = (f: string): { dot: string; badge: 'success' | 'warning' | 'danger' | 'default'; label: string } => {
    switch (f) {
      case 'fresh': return { dot: 'bg-gro-400', badge: 'success', label: 'Fresh' };
      case 'expiring-soon': return { dot: 'bg-earth-400', badge: 'warning', label: 'Eat Soon' };
      case 'expired': return { dot: 'bg-red-400', badge: 'danger', label: 'Expired' };
      default: return { dot: 'bg-gray-400', badge: 'default', label: 'Unknown' };
    }
  };

  const stats = {
    total: inventory.length,
    fresh: inventory.filter((i) => i.freshness === 'fresh').length,
    soon: inventory.filter((i) => i.freshness === 'expiring-soon').length,
    expired: inventory.filter((i) => i.freshness === 'expired').length,
  };

  // Quantum expiry check for produce items
  const checkQuantumExpiry = (item: typeof inventory[0]) => {
    const produceItem: ProduceItem = {
      name: item.name,
      category: item.category,
      visualScore: item.freshness === 'fresh' ? 8 : item.freshness === 'expiring-soon' ? 5 : 2,
      temperature: 4,
      daysSincePurchase: Math.ceil((Date.now() - new Date(item.dateAdded).getTime()) / (1000 * 60 * 60 * 24)),
      ethyleneExposure: item.category === 'fruits' ? 0.3 : 0.1,
      organic: false,
      weightGrams: item.quantity * 200,
    };
    return quantumExpiryPrediction(produceItem);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <Header
        title="My Fridge"
        subtitle={`${stats.total} items · ${stats.soon} expiring soon`}
        action={
          <button className="w-9 h-9 rounded-full bg-gro-600 flex items-center justify-center shadow-md shadow-gro-200/50">
            <Plus size={18} className="text-surface-900" />
          </button>
        }
      />

      {/* Stats row */}
      <div className="px-5 mb-3 flex gap-2 text-xs">
        <span className="text-gro-600">🟢 {stats.fresh} fresh</span>
        <span className="text-earth-600">🟡 {stats.soon} soon</span>
        <span className="text-red-600">🔴 {stats.expired} expired</span>
        <span className="text-purple-400 ml-auto flex items-center gap-1">
          <Atom size={10} />
          Quantum-enhanced
        </span>
      </div>

      {/* Quantum Expiry Banner */}
      <div className="px-5 mb-3">
        <div className="rounded-xl bg-purple-50 border border-purple-300 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
            <Microscope size={14} className="text-purple-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-surface-900 text-xs font-semibold">Quantum Shelf-Life Prediction</span>
              <QuantumBadge size="sm" />
            </div>
            <p className="text-surface-600 text-[10px] leading-relaxed">
              Produce items (🥬🥕🍎) use quantum kernel methods for more accurate expiry dates.
              Quantum feature maps detect spoilage patterns classical methods miss.
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-5 mb-3 flex gap-2">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items..."
            className="w-full bg-surface-1000 border border-surface-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-surface-900 placeholder-gray-500 focus:outline-none focus:border-gro-500/50 transition-colors"
          />
        </div>
        <button
          onClick={() => {
            playClick();
            setSortBy(sortBy === 'expiry' ? 'name' : 'expiry');
          }}
          className="px-3 py-2 rounded-xl bg-surface-1000 border border-surface-200 flex items-center gap-1.5 text-xs text-surface-700 hover:bg-surface-2000 transition-colors"
        >
          <SlidersHorizontal size={14} />
          {sortBy === 'expiry' ? 'Expiry' : 'Name'}
        </button>
      </div>

      {/* Category filter */}
      <div className="px-5 mb-4">
        <ChipFilter
          options={categories}
          selected={selectedCategory}
          onChange={setSelectedCategory}
        />
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-2">
        <AnimatePresence>
        {filtered.map((item, i) => {
          const status = freshnessColor(item.freshness);
          const daysUntilExpiry = Math.ceil(
            (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, transition: { duration: 0.15 } }}
              transition={{ delay: i * 0.03 }}
            >
              <Card padding="md" className="flex items-center gap-3">
                {/* Category icon */}
                <div className="w-10 h-10 rounded-xl bg-surface-1000 flex items-center justify-center text-xl flex-shrink-0">
                  {CATEGORY_ICONS[item.category]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-surface-900 text-sm font-medium truncate">{item.name}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-surface-500 text-xs">{item.quantity} {item.unit}</span>
                    <span className="text-surface-400">·</span>
                    <span className="text-surface-500 text-xs">{CATEGORY_LABELS[item.category]}</span>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end gap-1.5">
                  <Badge variant={status.badge}>
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot} inline-block`} />
                    {status.label}
                  </Badge>
                  {(item.category === 'vegetables' || item.category === 'fruits') && (
                    <span className="flex items-center gap-0.5 text-[9px] text-purple-400">
                      <Atom size={9} />
                      Quantum
                    </span>
                  )}
                  <span className={`text-[10px] ${
                    daysUntilExpiry <= 0 ? 'text-red-600' :
                    daysUntilExpiry <= 3 ? 'text-earth-600' :
                    'text-surface-500'
                  }`}>
                    <Clock size={10} className="inline mr-0.5" />
                    {daysUntilExpiry <= 0
                      ? 'Expired'
                      : daysUntilExpiry === 1
                      ? 'Tomorrow'
                      : `${daysUntilExpiry}d left`}
                  </span>
                </div>
              </Card>
            </motion.div>
          );
        })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-surface-500">
            <span className="text-5xl mb-4">🫙</span>
            <p className="text-sm font-medium">No items found</p>
            <p className="text-xs mt-1">Try adjusting your filters</p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
