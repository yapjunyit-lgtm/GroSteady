import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Check, Plus, Trash2, Sparkles, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import { CATEGORY_ICONS, type Category } from '../../types';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

export default function ShoppingList() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const { playToggle, playQuantum } = useSound();

  const { shoppingList } = state;
  const unchecked = shoppingList.filter((i) => !i.checked);
  const checked = shoppingList.filter((i) => i.checked);

  const sourceLabel = (source: string) => {
    switch (source) {
      case 'low-stock': return { label: 'Low Stock', variant: 'warning' as const };
      case 'recipe': return { label: 'Recipe', variant: 'info' as const };
      case 'manual': return { label: 'Manual', variant: 'default' as const };
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <Header
        title="Shopping List"
        subtitle={`${unchecked.length} items to buy · ${checked.length} done`}
        action={
          <button
            onClick={() => {
              playQuantum();
              navigate('/optimizer');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-600 text-surface-900 text-xs font-semibold shadow-md shadow-purple-200/50 hover:bg-purple-500 transition-colors"
          >
            <Sparkles size={12} />
            Optimize
          </button>
        }
      />

      {/* Progress */}
      <div className="px-5 mb-4">
        <Card padding="md" className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gro-50 flex items-center justify-center">
            <ShoppingBag size={22} className="text-gro-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-surface-900 text-sm font-semibold">
                {Math.round((checked.length / Math.max(shoppingList.length, 1)) * 100)}% Complete
              </span>
              <span className="text-surface-500 text-xs">{checked.length}/{shoppingList.length}</span>
            </div>
            <ProgressBar
              value={checked.length}
              max={Math.max(shoppingList.length, 1)}
              color="green"
              size="md"
            />
          </div>
        </Card>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-2">
        {/* Unchecked items */}
        <AnimatePresence>
        {unchecked.map((item, i) => {
          const source = sourceLabel(item.source);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ delay: i * 0.03 }}
            >
              <Card
                padding="md"
                className="flex items-center gap-3"
                onClick={() => {
                  playToggle();
                  dispatch({ type: 'TOGGLE_SHOPPING_ITEM', payload: item.id });
                }}
              >
                <button className="w-6 h-6 rounded-md border-2 border-surface-200 flex items-center justify-center flex-shrink-0 hover:border-gro-400 transition-colors">
                  <Check size={14} className="text-transparent" />
                </button>
                <span className="text-xl flex-shrink-0">{CATEGORY_ICONS[item.category]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-surface-900 text-sm font-medium truncate">{item.name}</p>
                  <p className="text-surface-500 text-xs">{item.quantity} {item.unit}</p>
                </div>
                {source && <Badge variant={source.variant}>{source.label}</Badge>}
              </Card>
            </motion.div>
          );
        })}
        </AnimatePresence>

        {/* Checked items (collapsed) */}
        {checked.length > 0 && (
          <div className="pt-3">
            <p className="text-surface-500 text-xs font-medium mb-2 px-1">Already got these ✅</p>
            {checked.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-1"
              >
                <Card
                  padding="sm"
                  className="flex items-center gap-3 opacity-50"
                  onClick={() => {
                    playToggle();
                    dispatch({ type: 'TOGGLE_SHOPPING_ITEM', payload: item.id });
                  }}
                >
                  <div className="w-6 h-6 rounded-md bg-gro-600 flex items-center justify-center flex-shrink-0">
                    <Check size={14} className="text-surface-900" />
                  </div>
                  <span className="text-sm text-surface-600 line-through truncate flex-1">{item.name}</span>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {shoppingList.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-surface-500">
            <span className="text-5xl mb-4">🛒</span>
            <p className="text-sm font-medium">Your cart is empty</p>
            <p className="text-xs mt-1">Add items from recipes or manually</p>
          </div>
        )}
      </div>

      {/* Optimize CTA */}
      {unchecked.length > 0 && (
        <div className="absolute bottom-6 left-0 right-0 px-5 z-40">
          <Button
            variant="quantum"
            size="lg"
            className="w-full"
            onClick={() => navigate('/optimizer')}
          >
            <Sparkles size={18} />
            Quantum Optimize ({unchecked.length} items)
          </Button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
