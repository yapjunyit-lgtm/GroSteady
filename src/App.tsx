import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from './context/AppContext';
import PhoneFrame from './components/layout/PhoneFrame';
import PageTransition from './components/transitions/PageTransition';
import Onboarding from './components/screens/Onboarding';
import Dashboard from './components/screens/Dashboard';
import Inventory from './components/screens/Inventory';
import Recipes from './components/screens/Recipes';
import ShoppingList from './components/screens/ShoppingList';
import StoreOptimizer from './components/screens/StoreOptimizer';
import ARNavigation from './components/screens/ARNavigation';
import Sustainability from './components/screens/Sustainability';

export default function App() {
  const { state } = useApp();
  const location = useLocation();

  if (!state.isOnboardingComplete) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center">
        <PhoneFrame>
          <Onboarding />
        </PhoneFrame>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center">
      <PhoneFrame>
        <PageTransition>
          <Routes location={location}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/shopping" element={<ShoppingList />} />
            <Route path="/optimizer" element={<StoreOptimizer />} />
            <Route path="/ar" element={<ARNavigation />} />
            <Route path="/sustainability" element={<Sustainability />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </PhoneFrame>
    </div>
  );
}
