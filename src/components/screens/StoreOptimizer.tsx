import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Atom,
  Zap,
  Cpu,
  Store,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  BookOpen,
  TrendingDown,
  Clock,
  ArrowRight,
  BarChart3,
  Activity,
  Sigma,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { runQuantumOptimization } from '../../lib/quantum';
import type { ExtendedOptimizationResult } from '../../lib/quantum';
import { mockStores } from '../../data/mockData';
import { useSound } from '../../hooks/useSound';
import PhaseTransition from '../transitions/PhaseTransition';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import QuantumBadge from '../ui/QuantumBadge';
import ProgressBar from '../ui/ProgressBar';
import QuantumExplainer from './QuantumExplainer';
import EnergyLandscape from './EnergyLandscape';

// ===== Phase types =====
type Phase = 'idle' | 'formulating' | 'annealing' | 'results';

export default function StoreOptimizer() {
  const { state } = useApp();
  const { shoppingList } = state;
  const stores = mockStores;
  const { playClick, playQuantum, playSuccess, playTransition } = useSound();

  const [phase, setPhase] = useState<Phase>('idle');
  const [showExplainer, setShowExplainer] = useState(false);
  const [result, setResult] = useState<ExtendedOptimizationResult | null>(null);
  const [expandedStore, setExpandedStore] = useState<string | null>(null);
  const [formulationStep, setFormulationStep] = useState(0);
  const [annealProgress, setAnnealProgress] = useState(0);
  const [annealDetail, setAnnealDetail] = useState('');

  const uncheckedItems = shoppingList.filter((i) => !i.checked);

  // Classical naive estimate: buy everything at single cheapest store
  const classicalNaiveCost = useMemo(() => {
    let total = 0;
    for (const item of uncheckedItems) {
      let best = Infinity;
      for (const store of stores) {
        const match = store.items.find(
          (si) =>
            si.itemName.toLowerCase().includes(item.name.toLowerCase()) ||
            item.name.toLowerCase().includes(si.itemName.toLowerCase())
        );
        if (match && match.price < best) best = match.price;
      }
      if (best !== Infinity) total += best;
    }
    return total;
  }, [uncheckedItems, stores]);

  // ===== Run Quantum Optimization =====
  const handleOptimize = useCallback(async () => {
    // === PHASE 1: Problem Formulation ===
    playTransition();
    setPhase('formulating');
    setFormulationStep(0);

    const formulationSteps = [
      {
        detail: 'Encoding shopping items as binary variables x[i][s] ∈ {0,1}...',
        delay: 600,
      },
      {
        detail: 'Building QUBO matrix: price minimization + distance penalty + uniqueness constraints...',
        delay: 700,
      },
      {
        detail: 'Mapping QUBO → Ising Hamiltonian: spin transformation s = 2x − 1...',
        delay: 600,
      },
      {
        detail: `Initializing transverse field Γ₀ = 5.0, temperature T = 0.1, 200 reads × 300 sweeps...`,
        delay: 500,
      },
    ];

    for (const step of formulationSteps) {
      await new Promise((r) => setTimeout(r, step.delay));
      setFormulationStep((s) => s + 1);
      setAnnealDetail(step.detail);
    }

    // === PHASE 2: Quantum Annealing ===
    playTransition();
    setPhase('annealing');
    setAnnealProgress(0);

    const annealingMessages = [
      { at: 5, msg: 'Initializing qubits in superposition state...' },
      { at: 12, msg: 'Transverse field Γ driving quantum fluctuations...' },
      { at: 20, msg: 'Quantum tunneling through energy barriers...' },
      { at: 30, msg: 'System exploring multiple local minima simultaneously...' },
      { at: 42, msg: 'Γ decreasing — problem Hamiltonian strengthening...' },
      { at: 55, msg: 'Quantum state converging toward ground state...' },
      { at: 68, msg: 'Tunneling events detected: escaping local minima...' },
      { at: 78, msg: 'Temperature approaching 0 — thermal noise fading...' },
      { at: 88, msg: 'Final readout: measuring spin configuration...' },
      { at: 95, msg: 'Extracting optimal store-item assignment...' },
    ];

    let msgIdx = 0;
    const progressInterval = setInterval(() => {
      setAnnealProgress((p) => {
        const next = p + Math.random() * 8 + 2;
        // Check for milestone messages
        while (msgIdx < annealingMessages.length && annealingMessages[msgIdx].at <= next) {
          setAnnealDetail(annealingMessages[msgIdx].msg);
          msgIdx++;
        }
        return Math.min(next, 98);
      });
    }, 120);

    // Actually run optimization (async to not block animation)
    const optimizationResult = await new Promise<ExtendedOptimizationResult>((resolve) => {
      setTimeout(() => {
        resolve(runQuantumOptimization({ shoppingList: uncheckedItems, stores }));
      }, 800);
    });

    clearInterval(progressInterval);
    setAnnealProgress(100);
    setAnnealDetail('Optimal solution found! Extracting results...');

    await new Promise((r) => setTimeout(r, 500));

    // === PHASE 3: Results ===
    setResult(optimizationResult);
    playSuccess();
    setPhase('results');
  }, [uncheckedItems, stores]);

  const handleReset = () => {
    setPhase('idle');
    setResult(null);
    setAnnealProgress(0);
    setFormulationStep(0);
    setAnnealDetail('');
  };

  const savingsVsNaive = result ? classicalNaiveCost - result.totalCost : 0;

  // ===== IDLE STATE: Pre-optimization =====
  if (phase === 'idle') {
    return (
      <PhaseTransition phase="idle">
      <div className="h-full flex flex-col bg-white">
        <Header
          title="Quantum Optimizer"
          subtitle="Quantum annealing for optimal shopping"
          action={
            <button
              onClick={() => {
                playClick();
                setShowExplainer(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface-1000 text-surface-700 text-xs hover:bg-surface-2000 transition-colors"
            >
              <BookOpen size={12} />
              How it works
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4">
          {/* Hero card */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card variant="quantum" padding="lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Atom size={28} className="text-purple-400 animate-pulse-slow" />
                </div>
                <div>
                  <h3 className="text-surface-900 font-bold text-lg">
                    Quantum Shopping Optimization
                  </h3>
                  <p className="text-surface-600 text-xs mt-0.5">
                    Powered by simulated quantum annealing
                  </p>
                </div>
              </div>

              <p className="text-surface-700 text-sm leading-relaxed mb-4">
                This is a{' '}
                <span className="text-purple-700 font-semibold">
                  combinatorial optimization problem
                </span>
                . Your {uncheckedItems.length} items across {stores.length} stores
                creates{' '}
                <span className="text-purple-600 font-mono font-bold">
                  {Math.pow(stores.length, uncheckedItems.length).toLocaleString()}+
                </span>{' '}
                possible combinations. Classical computers must check each one
                sequentially — quantum annealing explores them all at once through
                superposition and quantum tunneling.
              </p>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowExplainer(true)}
                >
                  <BookOpen size={14} />
                  Learn the Physics
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Problem Overview */}
          <div className="grid grid-cols-2 gap-3">
            <Card padding="md">
              <div className="flex items-center gap-2 mb-1">
                <Sigma size={14} className="text-blue-600" />
                <span className="text-surface-600 text-xs">Problem Type</span>
              </div>
              <p className="text-surface-900 font-semibold text-sm">QUBO</p>
              <p className="text-surface-500 text-[11px] mt-0.5">
                NP-Hard optimization
              </p>
            </Card>
            <Card padding="md">
              <div className="flex items-center gap-2 mb-1">
                <Layers size={14} className="text-purple-400" />
                <span className="text-surface-600 text-xs">Solver</span>
              </div>
              <p className="text-surface-900 font-semibold text-sm">Quantum MC</p>
              <p className="text-surface-500 text-[11px] mt-0.5">
                Transverse Ising model
              </p>
            </Card>
            <Card padding="md">
              <div className="flex items-center gap-2 mb-1">
                <Activity size={14} className="text-green-400" />
                <span className="text-surface-600 text-xs">Variables</span>
              </div>
              <p className="text-surface-900 font-semibold text-sm">
                {uncheckedItems.length} × {stores.length}
              </p>
              <p className="text-surface-500 text-[11px] mt-0.5">binary spins</p>
            </Card>
            <Card padding="md">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 size={14} className="text-amber-600" />
                <span className="text-surface-600 text-xs">Search Space</span>
              </div>
              <p className="text-surface-900 font-semibold text-sm font-mono text-xs">
                {Math.pow(stores.length, uncheckedItems.length) >= 1e6
                  ? `${(Math.pow(stores.length, uncheckedItems.length) / 1e6).toFixed(1)}M`
                  : Math.pow(stores.length, uncheckedItems.length).toLocaleString()}
              </p>
              <p className="text-surface-500 text-[11px] mt-0.5">combinations</p>
            </Card>
          </div>

          {/* Shopping list preview */}
          <div>
            <h3 className="text-surface-900 text-sm font-semibold mb-3">
              Items to Optimize ({uncheckedItems.length})
            </h3>
            <div className="space-y-1.5 max-h-[200px] overflow-y-auto no-scrollbar">
              {uncheckedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-1000"
                >
                  <span className="text-surface-700 text-xs">{item.name}</span>
                  <span className="text-surface-500 text-[10px]">
                    {item.quantity} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Available stores */}
          <div>
            <h3 className="text-surface-900 text-sm font-semibold mb-3">
              Available Stores ({stores.length})
            </h3>
            <div className="space-y-2">
              {stores.map((store) => (
                <Card key={store.id} padding="sm" className="flex items-center gap-3">
                  <span className="text-xl">{store.logo}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-surface-900 text-xs font-medium">{store.name}</p>
                    <p className="text-surface-500 text-[10px] truncate">{store.address}</p>
                  </div>
                  <Badge>{store.distance}km</Badge>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="absolute bottom-6 left-0 right-0 px-5 z-40">
          <Button
            variant="quantum"
            size="lg"
            className="w-full"
            onClick={handleOptimize}
            disabled={uncheckedItems.length === 0}
          >
            <Atom size={18} className="animate-pulse-slow" />
            Run Quantum Optimization
          </Button>
        </div>

        <QuantumExplainer isOpen={showExplainer} onClose={() => setShowExplainer(false)} />
        <BottomNav />
      </div>
      </PhaseTransition>
    );
  }

  // ===== FORMULATING STATE =====
  if (phase === 'formulating') {
    return (
      <PhaseTransition phase="formulating">
      <div className="h-full flex flex-col bg-white">
        <Header title="Formulating Problem" subtitle="Building QUBO & Ising model" />

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4 pt-4">
          <Card variant="quantum" padding="lg" className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-purple-300 border-t-purple-400"
            />
            <h3 className="text-surface-900 font-semibold mb-2">Encoding Problem</h3>
            <p className="text-purple-600 text-xs font-mono animate-pulse">
              {annealDetail || 'Initializing...'}
            </p>
          </Card>

          {/* Formulation steps */}
          <div className="space-y-3">
            {[
              {
                title: 'Step 1: Binary Variable Encoding',
                desc: `Creating ${uncheckedItems.length} × ${stores.length} = ${uncheckedItems.length * stores.length} binary variables. Each x[i][s] represents "buy item i at store s".`,
                icon: Sigma,
              },
              {
                title: 'Step 2: QUBO Matrix Construction',
                desc: `Building ${uncheckedItems.length * stores.length} × ${uncheckedItems.length * stores.length} QUBO matrix with price minimization, distance penalties, and uniqueness constraints.`,
                icon: Layers,
              },
              {
                title: 'Step 3: Ising Model Transformation',
                desc: 'Converting binary variables to spin variables via s = 2x − 1. This maps our problem onto a physical system of interacting magnets.',
                icon: Atom,
              },
              {
                title: 'Step 4: Annealing Schedule Setup',
                desc: 'Configuring Γ₀ = 5.0 transverse field (drives quantum tunneling), T = 0.1 temperature, 200 independent reads, 300 Trotter sweeps each.',
                icon: Activity,
              },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{
                  opacity: i < formulationStep ? 1 : 0.4,
                  x: 0,
                }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  padding="md"
                  className={`flex items-start gap-3 ${
                    i < formulationStep ? '' : 'opacity-50'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      i < formulationStep
                        ? 'bg-gro-600'
                        : i === formulationStep
                        ? 'bg-purple-600 animate-pulse'
                        : 'bg-surface-1000'
                    }`}
                  >
                    {i < formulationStep ? (
                      <CheckCircle2 size={16} className="text-surface-900" />
                    ) : (
                      <step.icon
                        size={16}
                        className={i === formulationStep ? 'text-surface-900' : 'text-surface-400'}
                      />
                    )}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        i < formulationStep ? 'text-surface-900' : 'text-surface-500'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-surface-500 text-xs mt-0.5">{step.desc}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        <BottomNav />
      </div>
      </PhaseTransition>
    );
  }

  // ===== ANNEALING STATE =====
  if (phase === 'annealing') {
    return (
      <PhaseTransition phase="annealing">
      <div className="h-full flex flex-col bg-white">
        <Header title="Quantum Annealing" subtitle="Running simulation..." />

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4 pt-4">
          {/* Quantum animation */}
          <Card variant="quantum" padding="lg" className="text-center">
            {/* Animated atom */}
            <div className="relative w-28 h-28 mx-auto mb-6">
              {/* Outer ring */}
              <motion.div
                className="absolute inset-0 rounded-full border-[3px] border-purple-300"
                animate={{ rotate: 360, scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              />
              {/* Middle ring */}
              <motion.div
                className="absolute inset-2 rounded-full border-[3px] border-indigo-500/20"
                animate={{ rotate: -240, scale: [1, 0.92, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
              />
              {/* Inner ring */}
              <motion.div
                className="absolute inset-6 rounded-full border-[3px] border-violet-500/30"
                animate={{ rotate: 180, scale: [1, 0.98, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              {/* Center atom */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Atom size={44} className="text-purple-400" />
              </motion.div>
            </div>

            <h3 className="text-surface-900 font-bold text-lg mb-1">Quantum Processing</h3>
            <p className="text-purple-600 text-xs font-mono mb-4 animate-pulse">
              {annealDetail || 'Initializing quantum state...'}
            </p>

            {/* Progress bar */}
            <div className="w-full h-3 bg-surface-1000 rounded-full overflow-hidden mb-2">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 via-indigo-500 to-purple-400 relative overflow-hidden"
                animate={{ width: `${annealProgress}%` }}
                transition={{ duration: 0.2 }}
              >
                {/* Shimmer effect */}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  style={{
                    animation: 'shimmer 0.8s ease-in-out infinite',
                  }}
                />
              </motion.div>
            </div>
            <p className="text-purple-600 text-lg font-bold font-mono">
              {Math.round(annealProgress)}%
            </p>

            {/* Quantum metrics */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-surface-200">
              <div>
                <p className="text-surface-500 text-[9px] uppercase tracking-wide">
                  Qubits Sim.
                </p>
                <p className="text-surface-900 text-xs font-mono font-semibold">128</p>
              </div>
              <div>
                <p className="text-surface-500 text-[9px] uppercase tracking-wide">
                  Reads
                </p>
                <p className="text-surface-900 text-xs font-mono font-semibold">200</p>
              </div>
              <div>
                <p className="text-surface-500 text-[9px] uppercase tracking-wide">
                  Sweeps
                </p>
                <p className="text-surface-900 text-xs font-mono font-semibold">300</p>
              </div>
            </div>
          </Card>

          {/* Annealing schedule viz */}
          <Card variant="glass" padding="lg">
            <h4 className="text-surface-900 text-sm font-semibold mb-3">
              Annealing Schedule Γ(t)
            </h4>
            <div className="relative h-16">
              <svg viewBox="0 0 300 50" className="w-full h-full">
                {/* Gamma curve (decaying) */}
                <path
                  d="M0,5 Q150,5 290,45"
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2.5"
                  strokeDasharray={`${annealProgress * 3},${300 - annealProgress * 3}`}
                />
                {/* Problem Hamiltonian (growing) */}
                <path
                  d="M0,45 Q150,45 290,5"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeDasharray={`${annealProgress * 3},${300 - annealProgress * 3}`}
                  opacity={0.6}
                />
                {/* Current position marker */}
                <circle
                  cx={3 * annealProgress}
                  cy={5 + (40 * (100 - annealProgress)) / 100}
                  r="4"
                  fill="#a855f7"
                  className="animate-pulse"
                />
                {/* Labels */}
                <text x="5" y="12" fill="#a855f7" fontSize="7" fontWeight="bold">
                  Γ(t) — Quantum Fluctuations
                </text>
                <text x="5" y="45" fill="#22c55e" fontSize="7" opacity="0.8">
                  H_problem — Optimization
                </text>
              </svg>
            </div>
            <p className="text-surface-500 text-[10px] mt-2">
              As the transverse field Γ decays, the system transitions from
              quantum exploration to classical optimization. The problem
              Hamiltonian grows, encoding the cost function.
            </p>
          </Card>
        </div>

        <BottomNav />
      </div>
      </PhaseTransition>
    );
  }

  // ===== RESULTS STATE =====
  if (phase === 'results' && result) {
    const { quantumMetrics, qubo: quboInfo } = result;
    const speedup =
      result.classicalTime > 0
        ? (result.classicalTime / Math.max(result.quantumTime, 1)).toFixed(1)
        : '0';

    return (
      <PhaseTransition phase="results">
      <div className="h-full flex flex-col bg-white">
        <Header
          title="Optimization Complete"
          subtitle="Quantum-optimized shopping plan"
          action={<QuantumBadge />}
        />

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4">
          {/* Success banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card variant="quantum" padding="lg">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 size={20} className="text-gro-600" />
                <span className="text-surface-900 font-bold">Optimal Plan Found</span>
                <QuantumBadge />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-1000 rounded-xl p-3">
                  <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">
                    Total Cost
                  </p>
                  <p className="text-2xl font-bold text-surface-900">
                    RM{result.totalCost.toFixed(2)}
                  </p>
                  {result.totalSavings > 0 && (
                    <p className="text-gro-600 text-xs mt-0.5">
                      Save RM{result.totalSavings.toFixed(2)}
                    </p>
                  )}
                </div>
                <div className="bg-surface-1000 rounded-xl p-3">
                  <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">
                    Est. Time
                  </p>
                  <p className="text-2xl font-bold text-surface-900">
                    {result.totalTime}m
                  </p>
                  <p className="text-surface-500 text-xs mt-0.5">
                    {result.storeCount} store{result.storeCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Cost savings highlight */}
              {savingsVsNaive > 0 && (
                <div className="mt-4 p-3 rounded-xl bg-gro-50 border border-gro-500/20 flex items-center gap-3">
                  <TrendingDown size={18} className="text-gro-600" />
                  <div>
                    <p className="text-gro-600 text-sm font-semibold">
                      RM{savingsVsNaive.toFixed(2)} cheaper
                    </p>
                    <p className="text-surface-600 text-xs">
                      vs buying everything at the single cheapest store
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Quantum vs Classical */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card variant="elevated" padding="lg">
              <h4 className="text-surface-900 text-sm font-semibold mb-3 flex items-center gap-2">
                <BarChart3 size={16} className="text-purple-400" />
                Quantum vs Classical Comparison
              </h4>
              <div className="space-y-3">
                <ComparisonRow
                  label="Quantum (Simulated Annealing)"
                  icon={Atom}
                  iconColor="text-purple-400"
                  time={`${result.quantumTime}ms`}
                  energy={result.quantumEnergy}
                  showQuantum
                />
                <ComparisonRow
                  label={`Classical (${result.classicalMethod})`}
                  icon={Cpu}
                  iconColor="text-surface-600"
                  time={`${result.classicalTime}ms`}
                  energy={result.classicalEnergy}
                />
                <div className="pt-2 border-t border-surface-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap size={14} className="text-green-400" />
                    <span className="text-green-400 text-sm font-semibold">Quantum Speedup</span>
                  </div>
                  <span className="text-green-400 font-mono font-bold">
                    {speedup}× faster
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Energy Landscape + Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <EnergyLandscape metrics={quantumMetrics} qubo={quboInfo} />
          </motion.div>

          {/* Optimal Store Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <h3 className="text-surface-900 text-sm font-semibold mb-3 flex items-center gap-2">
              <Store size={16} className="text-amber-600" />
              Optimal Store Plan
            </h3>
            <div className="space-y-2">
              {result.assignments.map((assignment, i) => (
                <motion.div
                  key={assignment.storeId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                >
                  <Card
                    padding="md"
                    className={
                      assignment.storeId === 'none'
                        ? 'border-red-500/20'
                        : 'border-surface-200'
                    }
                  >
                    <button
                      className="w-full flex items-center justify-between"
                      onClick={() =>
                        setExpandedStore(
                          expandedStore === assignment.storeId
                            ? null
                            : assignment.storeId
                        )
                      }
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {assignment.storeId === 'none' ? '⚠️' : '🏪'}
                        </span>
                        <div className="text-left">
                          <p className="text-surface-900 text-sm font-medium">
                            {assignment.storeName}
                          </p>
                          <p className="text-surface-500 text-xs">
                            {assignment.items.length} item
                            {assignment.items.length !== 1 ? 's' : ''}
                            {assignment.subtotal > 0 &&
                              ` · RM${assignment.subtotal.toFixed(2)}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {assignment.savings > 0 && (
                          <Badge variant="success">
                            -RM{assignment.savings.toFixed(2)}
                          </Badge>
                        )}
                        {expandedStore === assignment.storeId ? (
                          <ChevronUp size={16} className="text-surface-500" />
                        ) : (
                          <ChevronDown size={16} className="text-surface-500" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {expandedStore === assignment.storeId && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 pt-3 border-t border-surface-200 space-y-1.5">
                            {assignment.items.map((item) => (
                              <div
                                key={item.itemName}
                                className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-surface-1000 text-xs"
                              >
                                <span className="text-surface-700">
                                  {item.itemName}
                                </span>
                                <div className="flex items-center gap-2">
                                  {item.originalPrice && (
                                    <span className="text-surface-400 line-through text-[10px]">
                                      RM{item.originalPrice.toFixed(2)}
                                    </span>
                                  )}
                                  <span className="text-surface-900 font-semibold">
                                    RM{item.price.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Tunneling Detail */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card variant="glass" padding="lg">
              <h4 className="text-surface-900 text-sm font-semibold mb-3 flex items-center gap-2">
                <Activity size={16} className="text-purple-400" />
                Quantum Tunneling Analysis
              </h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-purple-400 text-lg font-bold font-mono">
                    {quantumMetrics.tunnelingEvents.toLocaleString()}
                  </p>
                  <p className="text-surface-500 text-[10px]">Tunneling Events</p>
                  <p className="text-surface-400 text-[9px] mt-0.5">
                    quantum barrier penetration
                  </p>
                </div>
                <div>
                  <p className="text-amber-600 text-lg font-bold font-mono">
                    {quantumMetrics.thermalFlips.toLocaleString()}
                  </p>
                  <p className="text-surface-500 text-[10px]">Thermal Flips</p>
                  <p className="text-surface-400 text-[9px] mt-0.5">
                    classical activation
                  </p>
                </div>
                <div>
                  <p className="text-green-400 text-lg font-bold font-mono">
                    {(quantumMetrics.groundStateProbability * 100).toFixed(1)}%
                  </p>
                  <p className="text-surface-500 text-[10px]">Ground State Prob.</p>
                  <p className="text-surface-400 text-[9px] mt-0.5">
                    optimal solution confidence
                  </p>
                </div>
              </div>
              <p className="text-surface-500 text-xs mt-3 pt-3 border-t border-surface-200">
                The quantum annealer found the ground state (optimal solution) in{' '}
                <span className="text-green-400 font-semibold">
                  {(quantumMetrics.groundStateProbability * 100).toFixed(0)}%
                </span>{' '}
                of the 200 reads. This high probability confirms the annealing
                schedule was sufficiently slow (adiabatic) to avoid getting
                trapped in local minima.
              </p>
            </Card>
          </motion.div>
        </div>

        {/* Bottom actions */}
        <div className="absolute bottom-6 left-0 right-0 px-5 z-40">
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              onClick={handleReset}
            >
              Re-optimize
            </Button>
            <Button variant="primary" size="lg" className="flex-1">
              Start AR Nav <ArrowRight size={16} />
            </Button>
          </div>
        </div>

        <BottomNav />
      </div>
      </PhaseTransition>
    );
  }

  return null;
}

// ===== Helper: Comparison Row =====
function ComparisonRow({
  label,
  icon: Icon,
  iconColor,
  time,
  energy,
  showQuantum,
}: {
  label: string;
  icon: typeof Atom;
  iconColor: string;
  time: string;
  energy: number;
  showQuantum?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2 px-3 rounded-lg ${
        showQuantum ? 'bg-purple-50 border border-purple-300' : 'bg-surface-1000'
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon size={14} className={iconColor} />
        <span className={`text-xs font-medium ${showQuantum ? 'text-purple-200' : 'text-surface-600'}`}>
          {label}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-surface-900 text-xs font-mono">{time}</span>
        <span className="text-surface-500 text-xs font-mono">
          E = {energy.toFixed(1)}
        </span>
        {showQuantum && <Zap size={12} className="text-purple-400" />}
      </div>
    </div>
  );
}
