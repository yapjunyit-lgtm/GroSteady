import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  Atom,
  Brain,
  Zap,
  Cpu,
  Waves,
  TrendingDown,
  X,
  ArrowRight,
  Lightbulb,
  Sigma,
  Binary,
  GitBranch,
} from 'lucide-react';
import { useSound } from '../../hooks/useSound';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import QuantumBadge from '../ui/QuantumBadge';

interface QuantumExplainerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SECTIONS = [
  {
    id: 'problem',
    icon: Brain,
    title: 'The Problem',
    emoji: '🎯',
    color: 'text-amber-600',
    bg: 'from-amber-500/10 to-amber-500/5',
  },
  {
    id: 'qubo',
    icon: Sigma,
    title: 'QUBO Formulation',
    emoji: '📐',
    color: 'text-blue-600',
    bg: 'from-blue-500/10 to-blue-500/5',
  },
  {
    id: 'ising',
    icon: Atom,
    title: 'Ising Model',
    emoji: '🧲',
    color: 'text-purple-600',
    bg: 'from-purple-500/10 to-purple-500/5',
  },
  {
    id: 'tunneling',
    icon: Waves,
    title: 'Quantum Tunneling',
    emoji: '⚛️',
    color: 'text-indigo-600',
    bg: 'from-indigo-500/10 to-indigo-500/5',
  },
  {
    id: 'comparison',
    icon: Cpu,
    title: 'Quantum vs Classical',
    emoji: '⚡',
    color: 'text-cyan-600',
    bg: 'from-cyan-500/10 to-cyan-500/5',
  },
];

export default function QuantumExplainer({ isOpen, onClose }: QuantumExplainerProps) {
  const [activeSection, setActiveSection] = useState('problem');
  const { playClick, playTransition } = useSound();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] max-h-[85vh] bg-surface-50 rounded-t-3xl sm:rounded-3xl overflow-hidden border border-surface-200 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 bg-surface-50/95 backdrop-blur-xl border-b border-surface-200 px-5 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <Atom size={20} className="text-purple-400" />
                <h2 className="text-surface-900 font-bold text-lg">How Quantum Computing Helps</h2>
              </div>
              <button
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-surface-1000 flex items-center justify-center hover:bg-surface-2000 transition-colors"
              >
                <X size={16} className="text-surface-900" />
              </button>
            </div>

            {/* Section tabs */}
            <div className="flex overflow-x-auto no-scrollbar px-4 py-3 gap-2 border-b border-surface-200">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    playClick();
                    setActiveSection(s.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    activeSection === s.id
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-200/50'
                      : 'bg-surface-1000 text-surface-600 hover:bg-surface-2000'
                  }`}
                >
                  <s.icon size={12} />
                  {s.title}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="overflow-y-auto no-scrollbar p-5 pb-8 max-h-[55vh]">
              <AnimatePresence mode="wait">
                {activeSection === 'problem' && (
                  <ExplainerContent key="problem">
                    <SectionHeader emoji="🎯" title="The Optimization Challenge" />
                    <p className="text-surface-700 text-sm leading-relaxed mb-4">
                      When you need to buy <span className="text-surface-900 font-semibold">N items</span> from{' '}
                      <span className="text-surface-900 font-semibold">M stores</span> (each with different prices and
                      stock levels), finding the <span className="text-purple-700 font-semibold">cheapest combination</span> is
                      what mathematicians call a <span className="text-amber-600">combinatorial optimization problem</span>.
                    </p>

                    <Card variant="glass" padding="md" className="mb-4">
                      <div className="flex items-center gap-3">
                        <Binary size={24} className="text-amber-600 flex-shrink-0" />
                        <div>
                          <p className="text-surface-900 text-sm font-semibold">Search Space Explosion</p>
                          <p className="text-surface-600 text-xs mt-1">
                            With 8 items and 3 stores = <span className="text-amber-600 font-mono font-bold">3⁸ = 6,561</span> combinations.
                            With 15 items and 5 stores = <span className="text-red-600 font-mono font-bold">5¹⁵ ≈ 30 billion</span> combinations.
                          </p>
                        </div>
                      </div>
                    </Card>

                    <div className="bg-surface-1000 rounded-xl p-4 mb-4">
                      <p className="text-surface-600 text-xs uppercase tracking-wide mb-2">Classical Approach</p>
                      <p className="text-surface-700 text-sm leading-relaxed">
                        A classical computer would need to <span className="text-surface-900">check each combination one by one</span>.
                        For 30 billion options, even at 1 billion checks/second, that's <span className="text-red-600">30 seconds per query</span> —
                        far too slow for a mobile app.
                      </p>
                    </div>

                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-300">
                      <p className="text-purple-600 text-xs uppercase tracking-wide mb-2">Quantum Approach</p>
                      <p className="text-surface-700 text-sm leading-relaxed">
                        A quantum annealer <span className="text-purple-700 font-semibold">explores all combinations simultaneously</span> using
                        superposition. It finds the optimal solution in microseconds by following the laws of quantum physics
                        rather than brute-force checking.
                      </p>
                    </div>
                  </ExplainerContent>
                )}

                {activeSection === 'qubo' && (
                  <ExplainerContent key="qubo">
                    <SectionHeader emoji="📐" title="QUBO: Quadratic Unconstrained Binary Optimization" />
                    <p className="text-surface-700 text-sm leading-relaxed mb-4">
                      We convert our shopping problem into a mathematical format quantum computers understand:{' '}
                      <span className="text-blue-600 font-semibold">QUBO</span>.
                    </p>

                    <Card variant="glass" padding="lg" className="mb-4">
                      <h4 className="text-surface-900 text-sm font-semibold mb-3">Binary Variables</h4>
                      <div className="bg-surface-10000 rounded-lg p-3 font-mono text-sm text-center mb-3">
                        <span className="text-blue-600">x[i][s]</span>
                        <span className="text-surface-500"> ∈ {'{0, 1}'} </span>
                        <span className="text-surface-600">= </span>
                        <span className="text-green-400">1</span>
                        <span className="text-surface-600"> if item </span>
                        <span className="text-blue-600">i</span>
                        <span className="text-surface-600"> bought at store </span>
                        <span className="text-blue-600">s</span>
                      </div>

                      <h4 className="text-surface-900 text-sm font-semibold mb-2">Objective Function</h4>
                      <div className="bg-surface-10000 rounded-lg p-3 font-mono text-xs text-surface-700 leading-relaxed">
                        <span className="text-surface-500">minimize </span>
                        <span className="text-green-400">Σᵢ Σₛ (price[i][s] × x[i][s])</span>
                        <br />
                        <span className="text-surface-500">  + λ × </span>
                        <span className="text-yellow-400">Σₛ (distance[s] × used[s])</span>
                        <br />
                        <span className="text-surface-500">  + P × </span>
                        <span className="text-red-600">Σᵢ (1 - Σₛ x[i][s])²</span>
                        <span className="text-surface-400">  ← constraint penalty</span>
                      </div>
                    </Card>

                    <p className="text-surface-600 text-xs leading-relaxed">
                      The first term minimizes cost, the second penalizes long travel distances,
                      and the third <span className="text-red-600">enforces</span> that each item is bought exactly once.
                    </p>
                  </ExplainerContent>
                )}

                {activeSection === 'ising' && (
                  <ExplainerContent key="ising">
                    <SectionHeader emoji="🧲" title="From QUBO to the Ising Model" />
                    <p className="text-surface-700 text-sm leading-relaxed mb-4">
                      Quantum annealers don't solve QUBO directly — they solve the{' '}
                      <span className="text-purple-700 font-semibold">Ising model</span>, a physics model of
                      interacting magnets (spins).
                    </p>

                    <Card variant="glass" padding="lg" className="mb-4">
                      <h4 className="text-surface-900 text-sm font-semibold mb-3">Spin Transformation</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="bg-surface-10000 rounded-lg px-3 py-2 font-mono text-sm text-surface-700 flex-1">
                            x ∈ {'{0, 1}'} → s ∈ {'{+1, -1}'}
                          </div>
                          <ArrowRight size={16} className="text-purple-400 flex-shrink-0" />
                          <div className="bg-surface-10000 rounded-lg px-3 py-2 font-mono text-sm text-purple-600 flex-1">
                            s = 2x - 1
                          </div>
                        </div>
                      </div>
                    </Card>

                    <Card variant="glass" padding="lg">
                      <h4 className="text-surface-900 text-sm font-semibold mb-3">Ising Hamiltonian</h4>
                      <div className="bg-surface-10000 rounded-lg p-3 font-mono text-xs text-surface-700 leading-relaxed">
                        <span className="text-purple-400">H_problem</span>
                        <span className="text-surface-500"> = </span>
                        <span className="text-blue-600">Σᵢ hᵢ σᶻᵢ</span>
                        <span className="text-surface-500"> + </span>
                        <span className="text-blue-600">Σᵢⱼ Jᵢⱼ σᶻᵢ σᶻⱼ</span>
                      </div>
                      <p className="text-surface-500 text-xs mt-3">
                        hᵢ = local magnetic field (linear bias) <br />
                        Jᵢⱼ = coupling between spins i and j (quadratic interaction)<br />
                        σᶻ = Pauli-Z operator (measures spin: ↑ or ↓)
                      </p>
                    </Card>
                  </ExplainerContent>
                )}

                {activeSection === 'tunneling' && (
                  <ExplainerContent key="tunneling">
                    <SectionHeader emoji="⚛️" title="Quantum Tunneling — The Key Advantage" />
                    <p className="text-surface-700 text-sm leading-relaxed mb-4">
                      Classical algorithms get <span className="text-red-600">stuck in local minima</span>.
                      Quantum tunneling allows the system to <span className="text-purple-700 font-semibold">pass through energy barriers</span>.
                    </p>

                    {/* Visual: Energy landscape */}
                    <Card variant="quantum" padding="lg" className="mb-4">
                      <h4 className="text-surface-900 text-sm font-semibold mb-3">Energy Landscape Visualization</h4>
                      <div className="relative h-32 bg-surface-10000 rounded-lg overflow-hidden mb-3">
                        {/* Energy curve with local minima */}
                        <svg viewBox="0 0 300 100" className="w-full h-full">
                          {/* Energy curve */}
                          <path
                            d="M0,60 Q20,60 35,30 Q50,0 65,45 Q80,90 95,10 Q110,0 125,40 Q140,80 155,5 Q170,0 185,35 Q200,70 215,20 Q230,0 245,50 Q260,90 275,15 Q290,0 300,50"
                            fill="none"
                            stroke="#a855f7"
                            strokeWidth="2"
                          />
                          {/* Global minimum marker */}
                          <circle cx="155" cy="5" r="4" fill="#22c55e" />
                          <text x="155" y="0" textAnchor="middle" fill="#22c55e" fontSize="8">★ Global Min</text>
                          {/* Local minimum marker */}
                          <circle cx="95" cy="10" r="3" fill="#f59e0b" />
                          <text x="95" y="3" textAnchor="middle" fill="#f59e0b" fontSize="7">Local Min</text>

                          {/* Classical: must climb over */}
                          <path d="M85,10 Q88,40 95,10" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,2" />
                          <text x="65" y="50" fill="#f59e0b" fontSize="7">Classical: climbs over barrier ↑</text>

                          {/* Quantum: tunnels through */}
                          <path d="M95,10 L155,5" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="2,2" />
                          <text x="115" y="75" fill="#22c55e" fontSize="7">Quantum: tunnels through →</text>
                        </svg>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-amber-50 rounded-lg p-3">
                          <p className="text-amber-600 font-semibold mb-1">Classical (Thermal)</p>
                          <p className="text-surface-600 leading-relaxed">
                            Must climb over energy barriers using thermal energy. Gets trapped in local minima
                            when kT {'<'} barrier height.
                          </p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3">
                          <p className="text-purple-400 font-semibold mb-1">Quantum (Tunneling)</p>
                          <p className="text-surface-600 leading-relaxed">
                            Wavefunction penetrates through barriers. Probability ~ e^(-barrier_width × √barrier_height / Γ).
                          </p>
                        </div>
                      </div>
                    </Card>

                    <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-500/20">
                      <p className="text-indigo-600 text-xs uppercase tracking-wide mb-2">The Transverse Field Γ(t)</p>
                      <p className="text-surface-700 text-sm leading-relaxed">
                        At the start, Γ is <span className="text-indigo-600 font-semibold">large</span> → system explores
                        all states freely (quantum superposition). As Γ <span className="text-indigo-600">decreases</span> to 0,
                        the system settles into the <span className="text-green-400 font-semibold">global minimum energy state</span> —
                        the optimal shopping plan.
                      </p>
                    </div>
                  </ExplainerContent>
                )}

                {activeSection === 'comparison' && (
                  <ExplainerContent key="comparison">
                    <SectionHeader emoji="⚡" title="Quantum vs Classical: Head-to-Head" />

                    <div className="space-y-3 mb-4">
                      <div className="bg-purple-50 rounded-xl p-4 border border-purple-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Atom size={16} className="text-purple-400" />
                          <span className="text-purple-700 font-semibold text-sm">Quantum Annealing</span>
                          <QuantumBadge size="sm" />
                        </div>
                        <ul className="space-y-1.5">
                          {[
                            'Explores all states simultaneously (superposition)',
                            'Quantum tunneling escapes local minima',
                            'Polynomial scaling for many problem classes',
                            'Finds global optimum with high probability',
                            'Runs on specialized hardware (D-Wave) or simulators',
                          ].map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-surface-700">
                              <span className="text-purple-400 mt-0.5">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white rounded-xl p-4 border border-surface-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Cpu size={16} className="text-surface-600" />
                          <span className="text-surface-700 font-semibold text-sm">Classical Computing</span>
                        </div>
                        <ul className="space-y-1.5">
                          {[
                            'Checks states sequentially (or with heuristics)',
                            'Thermal activation only — easily trapped',
                            'Exponential scaling for NP-hard problems',
                            'Greedy algorithms often return suboptimal results',
                            'Runs on any CPU — widely available',
                          ].map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-surface-600">
                              <span className="text-surface-400 mt-0.5">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <Card variant="glass" padding="md">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb size={14} className="text-amber-600" />
                        <span className="text-surface-900 text-sm font-semibold">When is quantum better?</span>
                      </div>
                      <p className="text-surface-600 text-xs leading-relaxed">
                        Quantum advantage emerges when the search space is <span className="text-surface-900">large and rugged</span> —
                        many items, many stores, complex constraints. For a small list of 2-3 items,
                        classical is fine. But as the problem grows, quantum annealing provides
                        <span className="text-purple-600"> exponential speedup</span> by avoiding the
                        combinatorial explosion.
                      </p>
                    </Card>
                  </ExplainerContent>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SectionHeader({ emoji, title }: { emoji: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-2xl">{emoji}</span>
      <h3 className="text-surface-900 font-bold text-lg">{title}</h3>
    </div>
  );
}

function ExplainerContent({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
