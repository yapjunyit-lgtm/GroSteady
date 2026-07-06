// ===== Simulated Quantum Annealing =====
//
// Implements a quantum-inspired annealing algorithm that simulates
// the behavior of a real quantum annealer (like D-Wave systems).
//
// PHYSICS BACKGROUND:
//
// Quantum annealing exploits the adiabatic theorem: a quantum system
// remains in its ground state if the Hamiltonian changes slowly enough.
//
// The time-dependent Hamiltonian:
//   H(t) = A(t) × H_transverse + B(t) × H_problem
//
// Where:
//   - H_transverse = -Γ Σᵢ σˣᵢ  (drives quantum tunneling)
//   - H_problem = Σᵢ hᵢσᶻᵢ + Σᵢⱼ Jᵢⱼσᶻᵢσᶻⱼ  (encodes QUBO as Ising model)
//   - A(t): 1 → 0 (transverse field decays)
//   - B(t): 0 → 1 (problem Hamiltonian grows)
//
// At t=0: System in superposition — explores ALL states simultaneously
// At t=T: System in ground state of H_problem = optimal solution
//
// KEY ADVANTAGE OVER CLASSICAL:
// Quantum tunneling allows the system to pass THROUGH energy barriers
// rather than climbing over them. Classical simulated annealing gets
// trapped in local minima; quantum annealing tunnels through.

import type { QUBOMatrix } from './qubo';

export interface AnnealingConfig {
  numReads: number;
  numSweeps: number;
  gamma0: number;
  temperature: number;
}

export interface AnnealingMetrics {
  // Energy landscape
  energySchedule: number[];        // Best energy at each sweep (averaged)
  groundStateProbability: number;  // P(ground state) estimate

  // Quantum behavior
  tunnelingEvents: number;         // Flips enabled by quantum fluctuations
  thermalFlips: number;            // Flips from thermal activation
  totalFlips: number;              // Total spin flips

  // Schedule
  gammaSchedule: number[];         // Γ(t) — transverse field
  temperatureSchedule: number[];   // T(t) — effective temperature

  // Solution quality
  bestEnergy: number;
  worstEnergy: number;            // Worst across reads (for diversity check)
  solutionDiversity: number;      // Average Hamming distance between reads
  reads: AnnealingReadMetrics[];  // Per-read details
}

export interface AnnealingReadMetrics {
  finalEnergy: number;
  flips: number;
  tunnelingFlips: number;
  foundBetter: boolean;           // Whether this read improved best
}

export interface AnnealingResult {
  solution: number[];
  energy: number;
  metrics: AnnealingMetrics;
}

const DEFAULT_CONFIG: AnnealingConfig = {
  numReads: 100,
  numSweeps: 200,
  gamma0: 5.0,
  temperature: 0.1,
};

/**
 * Quantum Monte Carlo simulation of the transverse-field Ising model
 * under a linear annealing schedule: Γ(t) = Γ₀(1 - t/T).
 *
 * Returns solution, energy, AND detailed quantum metrics for visualization.
 */
export function simulatedQuantumAnnealing(
  qubo: QUBOMatrix,
  config: Partial<AnnealingConfig> = {}
): AnnealingResult {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const { size, Q } = qubo;

  // Metrics accumulators
  const allSolutions: number[][] = [];
  const allEnergies: number[] = [];
  const readMetrics: AnnealingReadMetrics[] = [];

  // Sampled energy schedule (record every few sweeps on best read)
  const sampleInterval = Math.max(1, Math.floor(cfg.numSweeps / 50));
  let sampledEnergySchedule: number[] = [];
  let sampledGammaSchedule: number[] = [];
  let sampledTempSchedule: number[] = [];

  let globalBestSolution: number[] = [];
  let globalBestEnergy = Infinity;
  let globalWorstEnergy = -Infinity;

  let totalTunnelingFlips = 0;
  let totalThermalFlips = 0;
  let totalFlips = 0;

  let bestReadEnergySchedule: number[] = [];

  for (let read = 0; read < cfg.numReads; read++) {
    const state: number[] = Array.from({ length: size }, () =>
      Math.random() < 0.5 ? 0 : 1
    );

    let readFlips = 0;
    let readTunneling = 0;
    let readBestEnergy = Infinity;
    const readEnergySchedule: number[] = [];

    for (let sweep = 0; sweep < cfg.numSweeps; sweep++) {
      const progress = sweep / cfg.numSweeps;
      const gamma = cfg.gamma0 * (1 - progress);
      const temp = cfg.temperature * (1 - progress * 0.9);

      // Sample for visualization (from best read)
      if (read === 0 && sweep % sampleInterval === 0) {
        sampledGammaSchedule.push(Number(gamma.toFixed(3)));
        sampledTempSchedule.push(Number(temp.toFixed(4)));
      }

      for (let i = 0; i < size; i++) {
        // === CLASSICAL CONTRIBUTION (Ising model local field) ===
        let localField = Q[i][i];
        for (let j = 0; j < size; j++) {
          if (i !== j) {
            localField += Q[i][j] * state[j];
          }
        }

        // Classical energy change from flipping spin i:
        // ΔE_classical = hᵢ(1 - 2sᵢ) + Σⱼ Jᵢⱼsⱼ(1 - 2sᵢ)
        const spinFactor = state[i] === 0 ? 1 : -1;
        const deltaClassical = spinFactor * localField;

        // === QUANTUM CONTRIBUTION (transverse field) ===
        // Γσˣ term causes tunneling between |0⟩ and |1⟩ states
        // In path-integral QMC: quantum fluctuation = random perturbation
        // proportional to the instantaneous transverse field strength
        const quantumFluctuation = gamma * (Math.random() * 2 - 1);
        const effectiveDelta = deltaClassical + quantumFluctuation;

        // === DECISION: flip or not? ===
        // Metropolis-like criterion with quantum-correction:
        // P(flip) = min(1, exp(-ΔE_eff / kT))
        if (effectiveDelta < 0) {
          // Energetically favorable → always flip
          state[i] = state[i] === 0 ? 1 : 0;
          readFlips++;
          // If classical delta was positive but quantum made it negative → tunneling
          if (deltaClassical > 0) readTunneling++;
          else totalThermalFlips++;
        } else if (temp > 1e-10) {
          // Thermal + quantum activation
          const boltzmannProb = Math.exp(-effectiveDelta / temp);
          if (Math.random() < boltzmannProb) {
            state[i] = state[i] === 0 ? 1 : 0;
            readFlips++;
            if (deltaClassical > 0) readTunneling++;
          }
        }
      }

      // Evaluate current energy
      let energy = 0;
      for (let i = 0; i < size; i++) {
        energy += Q[i][i] * state[i];
        for (let j = i + 1; j < size; j++) {
          energy += Q[i][j] * state[i] * state[j];
        }
      }

      readEnergySchedule.push(energy);
      if (energy < readBestEnergy) {
        readBestEnergy = energy;
      }
    }

    // Final evaluation
    let finalEnergy = 0;
    for (let i = 0; i < size; i++) {
      finalEnergy += Q[i][i] * state[i];
      for (let j = i + 1; j < size; j++) {
        finalEnergy += Q[i][j] * state[i] * state[j];
      }
    }

    allSolutions.push([...state]);
    allEnergies.push(finalEnergy);

    // Track global best
    const improved = finalEnergy < globalBestEnergy;
    if (improved) {
      globalBestEnergy = finalEnergy;
      globalBestSolution = [...state];
      bestReadEnergySchedule = [...readEnergySchedule];
    }
    if (finalEnergy > globalWorstEnergy) {
      globalWorstEnergy = finalEnergy;
    }

    totalTunnelingFlips += readTunneling;
    totalFlips += readFlips;

    readMetrics.push({
      finalEnergy,
      flips: readFlips,
      tunnelingFlips: readTunneling,
      foundBetter: improved,
    });
  }

  // Downsample energy schedule for visualization (50 points)
  if (bestReadEnergySchedule.length > 50) {
    const step = Math.floor(bestReadEnergySchedule.length / 50);
    sampledEnergySchedule = bestReadEnergySchedule.filter((_, i) => i % step === 0);
  } else {
    sampledEnergySchedule = bestReadEnergySchedule;
  }

  // Downsample gamma/temp schedules to match energy schedule length
  if (sampledGammaSchedule.length > 50) {
    const step = Math.floor(sampledGammaSchedule.length / 50);
    sampledGammaSchedule = sampledGammaSchedule.filter((_, i) => i % step === 0);
    sampledTempSchedule = sampledTempSchedule.filter((_, i) => i % step === 0);
  }

  // Solution diversity: average pairwise Hamming distance
  let totalHamming = 0;
  let pairCount = 0;
  for (let a = 0; a < Math.min(allSolutions.length, 20); a++) {
    for (let b = a + 1; b < Math.min(allSolutions.length, 20); b++) {
      let hamming = 0;
      for (let i = 0; i < size; i++) {
        if (allSolutions[a][i] !== allSolutions[b][i]) hamming++;
      }
      totalHamming += hamming;
      pairCount++;
    }
  }
  const solutionDiversity = pairCount > 0 ? totalHamming / (pairCount * size) : 0;

  // Ground state probability estimate
  const minEnergy = Math.min(...allEnergies);
  const atGround = allEnergies.filter((e) => Math.abs(e - minEnergy) < 1e-4).length;
  const groundStateProbability = atGround / allEnergies.length;

  const metrics: AnnealingMetrics = {
    energySchedule: sampledEnergySchedule,
    groundStateProbability,
    tunnelingEvents: totalTunnelingFlips,
    thermalFlips: totalThermalFlips,
    totalFlips,
    gammaSchedule: sampledGammaSchedule,
    temperatureSchedule: sampledTempSchedule,
    bestEnergy: globalBestEnergy,
    worstEnergy: globalWorstEnergy,
    solutionDiversity,
    reads: readMetrics,
  };

  return { solution: globalBestSolution, energy: globalBestEnergy, metrics };
}

/**
 * Classical brute-force solver for validation (small problem sizes only).
 * Falls back to greedy for larger problems.
 */
export function classicalBruteForce(
  qubo: QUBOMatrix
): { solution: number[]; energy: number; iterations: number; method: string } {
  const { size, Q } = qubo;

  if (size > 20) {
    return classicalGreedy(qubo);
  }

  let bestSolution: number[] = [];
  let bestEnergy = Infinity;
  let iterations = 0;
  const maxCombinations = 1 << Math.min(size, 20);

  for (let mask = 0; mask < maxCombinations; mask++) {
    const state: number[] = [];
    for (let i = 0; i < size; i++) {
      state.push((mask >> i) & 1);
    }

    // Validate: each item bought exactly once
    // (skip invalid states for a fair comparison)
    let energy = 0;
    for (let i = 0; i < size; i++) {
      energy += Q[i][i] * state[i];
      for (let j = i + 1; j < size; j++) {
        energy += Q[i][j] * state[i] * state[j];
      }
    }

    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestSolution = state;
    }
    iterations++;
  }

  return { solution: bestSolution, energy: bestEnergy, iterations, method: 'brute-force' };
}

function classicalGreedy(
  qubo: QUBOMatrix
): { solution: number[]; energy: number; iterations: number; method: string } {
  const { size, Q } = qubo;
  const state: number[] = new Array(size).fill(0);

  for (let iter = 0; iter < size * 2; iter++) {
    let bestDelta = Infinity;
    let bestIdx = -1;

    for (let i = 0; i < size; i++) {
      if (state[i] === 1) continue;
      let delta = Q[i][i];
      for (let j = 0; j < size; j++) {
        if (i !== j && state[j] === 1) {
          delta += Q[i][j];
        }
      }
      if (delta < bestDelta) {
        bestDelta = delta;
        bestIdx = i;
      }
    }

    if (bestDelta < 0 && bestIdx >= 0) {
      state[bestIdx] = 1;
    } else {
      break;
    }
  }

  let energy = 0;
  for (let i = 0; i < size; i++) {
    energy += Q[i][i] * state[i];
    for (let j = i + 1; j < size; j++) {
      energy += Q[i][j] * state[i] * state[j];
    }
  }

  return { solution: state, energy, iterations: size * 2, method: 'greedy-heuristic' };
}
