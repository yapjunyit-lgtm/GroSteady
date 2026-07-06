import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Box, ChefHat, ShoppingCart, Navigation, Sparkles } from 'lucide-react';
import { useSound } from '../../hooks/useSound';

const NAV_ITEMS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/inventory', icon: Box, label: 'Fridge' },
  { path: '/recipes', icon: ChefHat, label: 'Recipes' },
  { path: '/shopping', icon: ShoppingCart, label: 'Cart' },
  { path: '/optimizer', icon: Sparkles, label: 'Quantum' },
  { path: '/ar', icon: Navigation, label: 'AR Nav' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { playNav, playQuantum } = useSound();

  const handleNav = (path: string) => {
    if (path === '/optimizer') playQuantum();
    else playNav();
    navigate(path);
  };

  return (
    <nav className="absolute bottom-6 left-0 right-0 z-40 px-4">
      <div className="bg-white backdrop-blur-xl rounded-2xl border border-surface-200 px-1 py-2 flex items-center justify-around">
        {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          const isOptimizer = path === '/optimizer';
          return (
            <motion.button
              key={path}
              onClick={() => handleNav(path)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors duration-200 ${
                isActive
                  ? isOptimizer
                    ? 'text-purple-600'
                    : 'text-gro-600'
                  : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className={`absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full ${
                      isOptimizer ? 'bg-purple-500' : 'bg-gro-500'
                    }`}
                  />
                )}
              </AnimatePresence>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
