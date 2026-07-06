import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Navigation,
  MapPin,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Target,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import { quantumRouteOptimizer } from '../../lib/quantum';
import type { ItemLocation, RouteResult } from '../../lib/quantum';
import QuantumBadge from '../ui/QuantumBadge';
import { Atom, Zap, Route, Cpu } from 'lucide-react';
import type { StoreLocation } from '../../types';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

// Simulated store layout
const SIMULATED_ITEMS: StoreLocation[] = [
  { id: 'nav-1', name: 'Fresh Spinach', shelf: 'A3', aisle: 'Produce', x: 15, y: 25 },
  { id: 'nav-2', name: 'Heavy Cream', shelf: 'C2', aisle: 'Dairy', x: 45, y: 60 },
  { id: 'nav-3', name: 'Balsamic Vinegar', shelf: 'D5', aisle: 'Condiments', x: 70, y: 30 },
  { id: 'nav-4', name: 'Chicken Breast', shelf: 'B1', aisle: 'Meat', x: 30, y: 80 },
  { id: 'nav-5', name: 'Strawberries', shelf: 'A1', aisle: 'Produce', x: 10, y: 20 },
  { id: 'nav-6', name: 'Walnuts', shelf: 'E3', aisle: 'Snacks', x: 80, y: 75 },
];

export default function ARNavigation() {
  const { state } = useApp();
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeItem, setActiveItem] = useState(0);
  const [foundItems, setFoundItems] = useState<Set<string>>(new Set());
  const [selectedStore, setSelectedStore] = useState('Jaya Grocer');
  const [useQuantumRoute, setUseQuantumRoute] = useState(false);
  const [quantumRoute, setQuantumRoute] = useState<RouteResult | null>(null);
  const { playClick, playQuantum, playSuccess, playTransition } = useSound();

  const items = SIMULATED_ITEMS;

  const handleQuantumRoute = () => {
    playQuantum();
    const locations: ItemLocation[] = SIMULATED_ITEMS.map((item, i) => ({
      id: `loc-${i + 1}`,
      name: item.name,
      aisle: item.aisle,
      shelf: item.shelf,
      x: item.x,
      y: item.y,
    }));
    const result = quantumRouteOptimizer(locations);
    setQuantumRoute(result);
    setUseQuantumRoute(true);
  };
  const currentItem = items[activeItem];

  const handleFound = () => {
    playSuccess();
    setFoundItems((prev) => {
      const next = new Set(prev);
      next.add(currentItem.id);
      return next;
    });
    if (activeItem < items.length - 1) {
      setActiveItem((i) => i + 1);
    }
  };

  const getDirectionArrow = () => {
    if (!currentItem) return ArrowUp;
    const cx = 50, cy = 50;
    const dx = currentItem.x - cx;
    const dy = currentItem.y - cy;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? ArrowRight : ArrowLeft;
    return dy > 0 ? ArrowDown : ArrowUp;
  };

  const DirectionIcon = getDirectionArrow();

  return (
    <div className="h-full flex flex-col bg-white">
      <Header
        title="AR Navigation"
        subtitle={`Navigate ${selectedStore}`}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4">
        {/* Store selector */}
        <div className="flex gap-2">
          {['Jaya Grocer', "Lotus's", 'AEON'].map((store) => (
            <button
              key={store}
              onClick={() => {
                playClick();
                setSelectedStore(store);
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                selectedStore === store
                  ? 'bg-gro-600 text-white'
                  : 'bg-surface-1000 text-surface-600 hover:bg-surface-2000'
              }`}
            >
              {store}
            </button>
          ))}
        </div>

        {!isNavigating ? (
          <>
            {/* Preview card */}
            <Card variant="elevated" className="text-center py-6">
              <div className="w-20 h-20 rounded-3xl bg-cyan-100 flex items-center justify-center mx-auto mb-4">
                <Navigation size={36} className="text-cyan-400" />
              </div>
              <h3 className="text-surface-900 font-semibold text-lg mb-1">AR Grocery GPS</h3>
              <p className="text-surface-600 text-xs px-4 mb-4">
                Point your camera at the store aisles and follow the AR arrows to find each item on your list quickly.
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-surface-500 mb-4">
                <span>📍 {selectedStore}</span>
                <span>🛒 {items.length} items</span>
                <span>⏱ ~{useQuantumRoute && quantumRoute ? quantumRoute.estimatedTimeMinutes : 8} min</span>
              </div>

              {/* Quantum Route Toggle */}
              <div className="mx-4">
                <button
                  onClick={handleQuantumRoute}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                    useQuantumRoute
                      ? 'bg-purple-50 border border-purple-300'
                      : 'bg-surface-1000 border border-surface-200 hover:bg-surface-1000'
                  }`}
                >
                  <Atom size={18} className={useQuantumRoute ? 'text-purple-600' : 'text-surface-500'} />
                  <div className="text-left flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${useQuantumRoute ? 'text-purple-600' : 'text-surface-600'}`}>
                        Quantum Route Optimization
                      </span>
                      {useQuantumRoute && <QuantumBadge size="sm" />}
                    </div>
                    <p className="text-surface-500 text-[11px]">
                      {useQuantumRoute && quantumRoute
                        ? `TSP solved via QAOA: ${quantumRoute.metrics.numItems} items, ${quantumRoute.metrics.searchSpaceSize.toLocaleString()} possible routes → optimal in ${quantumRoute.quantumTime}ms`
                        : 'Solve the Traveling Salesman Problem to find the shortest store path'}
                    </p>
                  </div>
                  {useQuantumRoute ? (
                    <Zap size={16} className="text-purple-400" />
                  ) : (
                    <Route size={16} className="text-surface-500" />
                  )}
                </button>
              </div>
            </Card>

            {/* Quantum Route Metrics */}
            {useQuantumRoute && quantumRoute && (
              <Card variant="quantum" padding="md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-surface-900 text-sm font-semibold">Quantum Route Results</span>
                  <QuantumBadge size="sm" />
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="bg-surface-1000 rounded-lg p-2">
                    <p className="text-surface-600 text-[10px]">Total Distance</p>
                    <p className="text-surface-900 font-bold">{quantumRoute.totalDistance} units</p>
                  </div>
                  <div className="bg-surface-1000 rounded-lg p-2">
                    <p className="text-surface-600 text-[10px]">Est. Walk Time</p>
                    <p className="text-surface-900 font-bold">{quantumRoute.estimatedTimeMinutes} min</p>
                  </div>
                  <div className="bg-surface-1000 rounded-lg p-2">
                    <p className="text-surface-600 text-[10px]">Qubits Used</p>
                    <p className="text-purple-600 font-bold font-mono">{quantumRoute.metrics.numQubits}</p>
                  </div>
                  <div className="bg-surface-1000 rounded-lg p-2">
                    <p className="text-surface-600 text-[10px]">Improvement</p>
                    <p className="text-green-400 font-bold">{quantumRoute.improvement}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Atom size={12} className="text-purple-400" />
                    <span className="text-purple-600">Quantum: {quantumRoute.quantumTime}ms</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Cpu size={12} className="text-surface-500" />
                    <span className="text-surface-500">Classical NN: {quantumRoute.classicalTime}ms</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Item list preview */}
            <div>
              <h3 className="text-surface-900 text-sm font-semibold mb-3">Items to Find</h3>
              <div className="space-y-2">
                {(useQuantumRoute && quantumRoute
                  ? quantumRoute.optimizedRoute.map(r => items.find(it => it.name === r.name)!).filter(Boolean)
                  : items
                ).map((item) => (
                  <Card key={item.id} padding="sm" className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface-1000 flex items-center justify-center text-sm">
                      🎯
                    </div>
                    <div className="flex-1">
                      <p className="text-surface-900 text-xs font-medium">{item.name}</p>
                      <p className="text-surface-500 text-[10px]">
                        Aisle {item.aisle} · Shelf {item.shelf}
                      </p>
                    </div>
                    <Badge variant="info">{item.aisle}</Badge>
                  </Card>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* AR Viewport (simulated) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="relative overflow-hidden h-[300px] bg-surface-50">
                {/* Simulated camera view */}
                <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900">
                  {/* Simulated shelves */}
                  <div className="absolute top-1/4 left-0 right-0 h-2 bg-amber-100" />
                  <div className="absolute top-1/2 left-0 right-0 h-2 bg-amber-100" />
                  <div className="absolute top-3/4 left-0 right-0 h-2 bg-amber-100" />

                  {/* Products */}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-6 h-8 bg-surface-1000 rounded"
                      style={{
                        left: `${8 + (i % 6) * 15}%`,
                        top: i < 6 ? '15%' : i < 12 ? '42%' : '68%',
                      }}
                    />
                  ))}

                  {/* AR Directional overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      className="w-20 h-20 rounded-full bg-cyan-100 border-2 border-cyan-400/50 flex items-center justify-center"
                      animate={{
                        scale: [1, 1.1, 1],
                        boxShadow: [
                          '0 0 20px rgba(6, 182, 212, 0.2)',
                          '0 0 40px rgba(6, 182, 212, 0.4)',
                          '0 0 20px rgba(6, 182, 212, 0.2)',
                        ],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <DirectionIcon size={32} className="text-cyan-400" />
                    </motion.div>
                  </div>

                  {/* Item indicator */}
                  <div
                    className="absolute w-14 h-14 rounded-full bg-cyan-100 border-3 border-cyan-400 animate-pulse flex items-center justify-center"
                    style={{
                      left: `${currentItem.x}%`,
                      top: `${currentItem.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <Target size={20} className="text-cyan-200" />
                  </div>

                  {/* Distance */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-surface-10000/80 backdrop-blur-lg rounded-full px-4 py-1.5 border border-surface-200">
                    <span className="text-surface-900 text-xs font-medium">
                      {currentItem.name} · {Math.round(Math.random() * 15 + 2)}m ahead
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Current target */}
            <Card variant="elevated" className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center">
                <MapPin size={22} className="text-cyan-400" />
              </div>
              <div className="flex-1">
                <p className="text-surface-900 font-semibold text-sm">{currentItem.name}</p>
                <p className="text-surface-600 text-xs">
                  Aisle {currentItem.aisle} · Shelf {currentItem.shelf}
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={handleFound} sound="success">
                <CheckCircle2 size={14} />
                Found
              </Button>
            </Card>

            {/* Progress */}
            <Card padding="md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-surface-900 text-sm font-medium">Progress</span>
                <span className="text-surface-600 text-xs">
                  {foundItems.size}/{items.length} found
                </span>
              </div>
              <div className="flex gap-1.5">
                {items.map((item, i) => (
                  <div
                    key={item.id}
                    className={`flex-1 h-2 rounded-full transition-all ${
                      foundItems.has(item.id)
                        ? 'bg-gro-500'
                        : i === activeItem
                        ? 'bg-cyan-500 animate-pulse'
                        : 'bg-surface-1000'
                    }`}
                  />
                ))}
              </div>
            </Card>
          </>
        )}

        {/* Start/Stop button */}
        <Button
          variant={isNavigating ? 'secondary' : 'primary'}
          size="lg"
          className="w-full"
          sound="transition"
          onClick={() => setIsNavigating(!isNavigating)}
        >
          {isNavigating ? (
            <>Stop Navigation</>
          ) : (
            <>
              <Play size={18} />
              Start AR Navigation
            </>
          )}
        </Button>
      </div>

      <BottomNav />
    </div>
  );
}
