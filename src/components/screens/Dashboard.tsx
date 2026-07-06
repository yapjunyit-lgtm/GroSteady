import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  TrendingDown,
  Leaf,
  ArrowRight,
  ShoppingBag,
  ChefHat,
  Box,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import BottomNav from '../layout/BottomNav';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import ProgressBar from '../ui/ProgressBar';
import QuantumBadge from '../ui/QuantumBadge';

export default function Dashboard() {
  const { state } = useApp();
  const navigate = useNavigate();
  const { playClick, playQuantum, playNav } = useSound();

  const { inventory, sustainability, shoppingList } = state;

  const totalItems = inventory.length;
  const expiringSoon = inventory.filter((i) => i.freshness === 'expiring-soon').length;
  const expired = inventory.filter((i) => i.freshness === 'expired').length;

  const STATS = [
    { label: 'Total Items', value: totalItems, icon: Box, color: 'text-gro-600', bg: 'bg-gro-50' },
    { label: 'Expiring Soon', value: expiringSoon, icon: AlertTriangle, color: 'text-earth-600', bg: 'bg-earth-500/10' },
    { label: 'CO₂ Saved', value: `${sustainability.totalCO2Saved}kg`, icon: Leaf, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Money Saved', value: `RM${sustainability.totalMoneySaved}`, icon: TrendingDown, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="pt-12 px-5 pb-2">
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-surface-600 text-xs">Good evening 👋</p>
            <h1 className="text-surface-900 text-2xl font-bold">{state.user.name}</h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gro-500 to-leaf-600 flex items-center justify-center text-lg shadow-md shadow-gro-200/50">
            {state.user.avatar}
          </div>
        </div>
        <p className="text-surface-500 text-xs">{state.user.household} · {state.user.members} members</p>
      </div>

      {/* Content */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex-1 overflow-y-auto no-scrollbar px-5 pt-3 pb-28 space-y-4"
      >
        {/* Quick Stats Grid */}
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          {STATS.map((stat) => (
            <Card key={stat.label} padding="md">
              <div className="flex items-start justify-between">
                <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon size={18} className={stat.color} />
                </div>
                <Badge variant={stat.label === 'Expiring Soon' && expiringSoon > 0 ? 'warning' : 'default'}>
                  {stat.label === 'Total Items' ? 'Live' : stat.label === 'Expiring Soon' ? 'Alert' : 'Saved'}
                </Badge>
              </div>
              <p className="text-2xl font-bold text-surface-900 mt-2">{stat.value}</p>
              <p className="text-xs text-surface-600 mt-0.5">{stat.label}</p>
            </Card>
          ))}
        </motion.div>

        {/* AI Summary */}
        <motion.div variants={item}>
          <Card variant="elevated" className="bg-gradient-to-r from-gro-50 to-surface-50">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gro-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xl">🤖</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-surface-900 font-semibold text-sm">AI Kitchen Assistant</span>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-surface-700 text-xs leading-relaxed">
                  {expiringSoon > 0
                    ? `⚠️ ${expiringSoon} items are expiring soon. I recommend checking your Spinach and Chicken Breast. Tap "Recipes" for meal ideas using these ingredients first!`
                    : '✅ Your fridge is looking good! All items are fresh. Keep up the great work reducing food waste.'}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item}>
          <h3 className="text-surface-900 font-semibold text-sm mb-3">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Fridge', icon: Box, path: '/inventory', color: 'from-gro-600 to-gro-400' },
              { label: 'Recipes', icon: ChefHat, path: '/recipes', color: 'from-amber-600 to-orange-400' },
              { label: 'Shop', icon: ShoppingBag, path: '/shopping', color: 'from-blue-600 to-blue-400' },
              { label: 'Optimize', icon: Sparkles, path: '/optimizer', color: 'from-purple-600 to-indigo-400', quantum: true },
              { label: 'AR Nav', icon: Navigation, path: '/ar', color: 'from-cyan-600 to-teal-400' },
              { label: 'Impact', icon: Leaf, path: '/sustainability', color: 'from-green-600 to-emerald-400' },
            ].map((action) => (
              <motion.button
                key={action.label}
                onClick={() => {
                  if (action.quantum) playQuantum();
                  else playClick();
                  navigate(action.path);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                className="flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-surface-1000 hover:bg-surface-1000"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg relative`}>
                  <action.icon size={20} className="text-white" />
                  {'quantum' in action && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-purple-400 rounded-full animate-pulse" />
                  )}
                </div>
                <span className="text-xs text-surface-700 font-medium">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Expiring Soon */}
        {expiringSoon > 0 && (
          <motion.div variants={item}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-surface-900 font-semibold text-sm">⚠️ Expiring Soon</h3>
              <button
                onClick={() => {
                  playNav();
                  navigate('/inventory');
                }}
                className="text-gro-600 text-xs font-medium flex items-center gap-1 hover:underline"
              >
                View all <ArrowRight size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {inventory
                .filter((i) => i.freshness === 'expiring-soon')
                .slice(0, 3)
                .map((item) => (
                  <Card key={item.id} padding="sm" className="flex items-center gap-3">
                    <span className="text-2xl">{item.category === 'meat' ? '🥩' : item.category === 'vegetables' ? '🥬' : item.category === 'dairy' ? '🥛' : item.category === 'fruits' ? '🍎' : '📦'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-surface-900 text-sm font-medium truncate">{item.name}</p>
                      <p className="text-surface-500 text-[11px]">{item.quantity} {item.unit}</p>
                    </div>
                    <Badge variant="warning">{item.expiryDate}</Badge>
                  </Card>
                ))}
            </div>
          </motion.div>
        )}

        {/* Shopping List Preview */}
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-surface-900 font-semibold text-sm">🛒 Shopping List</h3>
            <button
              onClick={() => {
                playNav();
                navigate('/shopping');
              }}
              className="text-gro-600 text-xs font-medium flex items-center gap-1 hover:underline"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <Card padding="sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-surface-900 text-sm font-medium">
                {shoppingList.filter((i) => !i.checked).length} items remaining
              </span>
              <span className="text-surface-500 text-xs">
                {shoppingList.filter((i) => i.checked).length} done
              </span>
            </div>
            <ProgressBar
              value={shoppingList.filter((i) => i.checked).length}
              max={shoppingList.length}
              color="green"
              size="md"
            />
          </Card>
        </motion.div>

        {/* Quantum Feature Banner */}
        <motion.div variants={item}>
          <Card
            variant="quantum"
            onClick={() => {
              playQuantum();
              navigate('/optimizer');
            }}
            className="cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xl">⚛️</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-surface-900 font-semibold text-sm">Quantum Optimizer</span>
                  <QuantumBadge />
                </div>
                <p className="text-surface-600 text-xs">
                  Find the optimal store combination for your shopping list
                </p>
              </div>
              <ArrowRight size={16} className="text-purple-400" />
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <BottomNav />
    </div>
  );
}
