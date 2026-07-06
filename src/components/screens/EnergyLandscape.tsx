import { useMemo } from 'react';
import type { AnnealingMetrics } from '../../lib/quantum';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

interface EnergyLandscapeProps {
  metrics: AnnealingMetrics;
  qubo: {
    size: number;
    numItems: number;
    numStores: number;
    totalCombinations: number;
    nonZeroEntries: number;
  };
}

export default function EnergyLandscape({ metrics, qubo }: EnergyLandscapeProps) {
  const {
    energySchedule,
    gammaSchedule,
    temperatureSchedule,
    tunnelingEvents,
    thermalFlips,
    totalFlips,
    groundStateProbability,
    solutionDiversity,
    bestEnergy,
    reads,
  } = metrics;

  // Normalize data for visualization
  const chartData = useMemo(() => {
    const points = energySchedule.length;
    if (points === 0) return [];

    const maxEnergy = Math.max(...energySchedule);
    const minEnergy = Math.min(...energySchedule);
    const range = maxEnergy - minEnergy || 1;

    return energySchedule.map((energy, i) => ({
      index: i,
      energy,
      normalized: ((energy - minEnergy) / range) * 100,
      gamma: gammaSchedule[i] ?? 0,
      temperature: temperatureSchedule[i] ?? 0,
      progress: Math.round((i / (points - 1)) * 100),
    }));
  }, [energySchedule, gammaSchedule, temperatureSchedule]);

  // Build SVG path for energy curve
  const energyPath = useMemo(() => {
    if (chartData.length < 2) return '';
    const width = 300;
    const height = 100;
    const padding = 10;

    return chartData
      .map((d, i) => {
        const x = padding + (i / (chartData.length - 1)) * (width - 2 * padding);
        const y = padding + (1 - d.normalized / 100) * (height - 2 * padding);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');
  }, [chartData]);

  // Read quality stats
  const improvedReads = reads.filter((r) => r.foundBetter).length;
  const avgFlipsPerRead = reads.length > 0 ? Math.round(totalFlips / reads.length) : 0;
  const tunnelingRatio = totalFlips > 0 ? Math.round((tunnelingEvents / totalFlips) * 100) : 0;

  const formatCombinations = (n: number) => {
    if (n < 1e6) return n.toLocaleString();
    if (n < 1e9) return `${(n / 1e6).toFixed(1)} million`;
    if (n < 1e12) return `${(n / 1e9).toFixed(1)} billion`;
    return `${(n / 1e12).toFixed(1)} trillion`;
  };

  return (
    <div className="space-y-4">
      {/* Energy convergence chart */}
      <Card variant="glass" padding="lg">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-surface-900 text-sm font-semibold">Energy Convergence</h4>
          <Badge variant="info">{chartData.length} samples</Badge>
        </div>
        <p className="text-surface-500 text-xs mb-3">
          As the transverse field Γ decreases, the system energy converges to the optimal solution.
        </p>

        <div className="relative h-[120px] bg-surface-10000 rounded-lg overflow-hidden mb-2">
          <svg viewBox="0 0 300 100" className="w-full h-full">
            {/* Grid lines */}
            {[25, 50, 75].map((y) => (
              <line
                key={y}
                x1="10" y1={y} x2="290" y2={y}
                stroke="#00000006" strokeWidth="0.5"
              />
            ))}
            <line x1="10" y1="10" x2="10" y2="90" stroke="#00000008" strokeWidth="1" />
            <line x1="10" y1="90" x2="290" y2="90" stroke="#00000008" strokeWidth="1" />

            {/* Energy curve */}
            <path
              d={energyPath}
              fill="none"
              stroke="#22c55e"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Start point */}
            {chartData.length > 0 && (
              <>
                <circle
                  cx={10 + (0 / (chartData.length - 1)) * 280}
                  cy={10 + (1 - chartData[0].normalized / 100) * 80}
                  r="3"
                  fill="#f59e0b"
                />
                <text
                  x={15}
                  y={10 + (1 - chartData[0].normalized / 100) * 80 - 5}
                  fill="#f59e0b"
                  fontSize="7"
                >
                  Start (Γ high)
                </text>
              </>
            )}

            {/* End point */}
            {chartData.length > 1 && (
              <>
                <circle
                  cx={290}
                  cy={10 + (1 - chartData[chartData.length - 1].normalized / 100) * 80}
                  r="3"
                  fill="#22c55e"
                />
                <text
                  x={245}
                  y={10 + (1 - chartData[chartData.length - 1].normalized / 100) * 80 - 5}
                  fill="#22c55e"
                  fontSize="7"
                >
                  Optimal (Γ → 0)
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Y-axis labels */}
        <div className="flex justify-between text-[9px] text-surface-400 px-3">
          <span>High Energy</span>
          <span>Low Energy (Better)</span>
        </div>
      </Card>

      {/* Annealing Schedule */}
      <Card variant="glass" padding="lg">
        <h4 className="text-surface-900 text-sm font-semibold mb-3">Annealing Schedule</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-purple-50 rounded-xl p-3">
            <p className="text-purple-400 text-xs font-semibold mb-1">
              Γ(t) — Transverse Field
            </p>
            <div className="relative h-2 bg-surface-1000 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-purple-300 rounded-full transition-all"
                style={{ width: '100%' }}
                title="Linear decay schedule"
              />
            </div>
            <p className="text-surface-500 text-[10px] mt-1.5">
              Γ₀ = 5.0 → Γ_T = 0 (linear decay)
            </p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3">
            <p className="text-amber-600 text-xs font-semibold mb-1">
              T(t) — Temperature
            </p>
            <div className="relative h-2 bg-surface-1000 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all"
                style={{ width: '100%' }}
              />
            </div>
            <p className="text-surface-500 text-[10px] mt-1.5">
              T₀ = 0.1 → T_T ≈ 0.01
            </p>
          </div>
        </div>
      </Card>

      {/* Quantum Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">QUBO Size</p>
          <p className="text-xl font-bold text-surface-900">{qubo.size}</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            {qubo.numItems} items × {qubo.numStores} stores
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Search Space</p>
          <p className="text-xl font-bold text-purple-600 font-mono">
            {formatCombinations(qubo.totalCombinations)}
          </p>
          <p className="text-surface-500 text-[10px] mt-0.5">possible combinations</p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Tunneling Events</p>
          <p className="text-xl font-bold text-purple-400">{tunnelingEvents.toLocaleString()}</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            {tunnelingRatio}% of all flips
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Total Spin Flips</p>
          <p className="text-xl font-bold text-surface-900">{totalFlips.toLocaleString()}</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            ~{avgFlipsPerRead} per read
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Ground State Prob.</p>
          <p className="text-xl font-bold text-green-400">{(groundStateProbability * 100).toFixed(1)}%</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            P(optimal solution)
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Solution Diversity</p>
          <p className="text-xl font-bold text-blue-600">{(solutionDiversity * 100).toFixed(1)}%</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            avg. Hamming distance
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Improved Reads</p>
          <p className="text-xl font-bold text-amber-600">{improvedReads}/{reads.length}</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            found better solution
          </p>
        </Card>
        <Card variant="glass" padding="md">
          <p className="text-surface-600 text-[10px] uppercase tracking-wide mb-1">Non-Zero QUBO Entries</p>
          <p className="text-xl font-bold text-surface-700">{qubo.nonZeroEntries.toLocaleString()}</p>
          <p className="text-surface-500 text-[10px] mt-0.5">
            of {qubo.size * qubo.size} matrix entries
          </p>
        </Card>
      </div>
    </div>
  );
}
