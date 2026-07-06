// ===== Quantum Store Optimizer =====
// High-level API that combines QUBO formulation with quantum annealing.
// Exposes full quantum metrics for educational visualization.

import type { ShoppingItem, Store, OptimizationResult, StoreAssignment } from '../../types';
import { buildQUBO, decodeSolution } from './qubo';
import { simulatedQuantumAnnealing, classicalBruteForce } from './annealing';
import type { AnnealingMetrics } from './annealing';
import type { QUBOMatrix } from './qubo';

export interface OptimizerInput {
  shoppingList: ShoppingItem[];
  stores: Store[];
}

export interface ExtendedOptimizationResult extends OptimizationResult {
  // Quantum metrics for education/visualization
  quantumMetrics: AnnealingMetrics;
  qubo: {
    size: number;
    numItems: number;
    numStores: number;
    totalCombinations: number;
    nonZeroEntries: number;
  };
  classicalMethod: string;
  classicalEnergy: number;
  quantumEnergy: number;
}

interface MatchResult {
  storeName: string;
  itemName: string;
  price: number;
  originalPrice: number | undefined;
}

/**
 * Run the quantum-accelerated store optimization.
 * Returns extended results with full quantum metrics.
 */
export function runQuantumOptimization(input: OptimizerInput): ExtendedOptimizationResult {
  const { shoppingList, stores } = input;

  const items = shoppingList.filter((item) => !item.checked);
  const availableStores = stores;

  if (items.length === 0 || availableStores.length === 0) {
    return createEmptyResult(items.length, availableStores.length);
  }

  // Build optimization input
  const itemIds = items.map((i) => i.id);
  const itemNames = items.map((i) => i.name);
  const storeIds = availableStores.map((s) => s.id);
  const storeNames = availableStores.map((s) => s.name);
  const storeDistances = availableStores.map((s) => s.distance);

  const matches: MatchResult[] = [];

  const prices: number[][] = items.map((item) =>
    availableStores.map((store) => {
      const match = store.items.find(
        (si) =>
          si.itemName.toLowerCase().includes(item.name.toLowerCase()) ||
          item.name.toLowerCase().includes(si.itemName.toLowerCase())
      );
      return match?.price ?? 999;
    })
  );

  const inStock: boolean[][] = items.map((item) =>
    availableStores.map((store) => {
      const match = store.items.find(
        (si) =>
          si.itemName.toLowerCase().includes(item.name.toLowerCase()) ||
          item.name.toLowerCase().includes(si.itemName.toLowerCase())
      );
      return match?.inStock ?? false;
    })
  );

  const quboInput = {
    itemIds,
    itemNames,
    storeIds,
    storeNames,
    prices,
    inStock,
    storeDistances,
  };

  // Build QUBO matrix
  const qubo = buildQUBO(quboInput);

  // Count non-zero entries for sparsity metric
  let nonZero = 0;
  for (let i = 0; i < qubo.size; i++) {
    for (let j = 0; j < qubo.size; j++) {
      if (qubo.Q[i][j] !== 0) nonZero++;
    }
  }

  // === QUANTUM SOLVER ===
  const qStart = performance.now();
  const qResult = simulatedQuantumAnnealing(qubo, {
    numReads: 200,
    numSweeps: 300,
    gamma0: 5.0,
  });
  const quantumTime = performance.now() - qStart;

  // === CLASSICAL SOLVER (for comparison) ===
  const cStart = performance.now();
  const cResult = classicalBruteForce(qubo);
  const classicalTime = performance.now() - cStart;

  // Decode quantum solution
  const assignMap = decodeSolution(qResult.solution, qubo.varMap, quboInput);

  // Build assignments
  const assignments: StoreAssignment[] = [];
  let totalCost = 0;
  let totalSavings = 0;
  let storeCount = 0;

  for (const [storeId, assignedItems] of assignMap) {
    if (assignedItems.length === 0) continue;
    storeCount++;

    const store = availableStores.find((s) => s.id === storeId);
    let subtotal = 0;
    let savings = 0;

    const itemsWithPricing = assignedItems.map((ai) => {
      const storeItem = store?.items.find((si) => si.itemName === ai.itemName);
      subtotal += ai.price;
      const origPrice = storeItem?.originalPrice;
      if (origPrice) {
        savings += origPrice - ai.price;
      }
      return {
        itemName: ai.itemName,
        price: ai.price,
        originalPrice: storeItem?.originalPrice,
      };
    });

    totalCost += subtotal;
    totalSavings += savings;

    assignments.push({
      storeId,
      storeName: store?.name ?? storeId,
      items: itemsWithPricing,
      subtotal,
      savings,
    });
  }

  // Unassigned items
  const assignedNames = new Set(
    assignments.flatMap((a) => a.items.map((i) => i.itemName))
  );
  const unassignedItems = itemNames.filter((n) => !assignedNames.has(n));

  if (unassignedItems.length > 0) {
    assignments.push({
      storeId: 'none',
      storeName: '⚠️ Not available',
      items: unassignedItems.map((n) => ({ itemName: n, price: 0 })),
      subtotal: 0,
      savings: 0,
    });
  }

  // Travel time estimate
  const totalDistance = assignments.reduce((sum, a) => {
    const s = availableStores.find((st) => st.id === a.storeId);
    return sum + (s?.distance ?? 0);
  }, 0);
  const totalTime = 5 + Math.round(totalDistance * 3);

  return {
    assignments,
    totalCost,
    totalSavings,
    totalTime,
    storeCount: assignments.filter((a) => a.storeId !== 'none').length,
    quantumTime: Math.round(quantumTime),
    classicalTime: Math.round(classicalTime),
    method: 'quantum',
    quantumMetrics: qResult.metrics,
    qubo: {
      size: qubo.size,
      numItems: items.length,
      numStores: availableStores.length,
      totalCombinations: Math.pow(availableStores.length, items.length),
      nonZeroEntries: nonZero,
    },
    classicalMethod: cResult.method,
    classicalEnergy: cResult.energy,
    quantumEnergy: qResult.energy,
  };
}

function createEmptyResult(
  numItems: number,
  numStores: number
): ExtendedOptimizationResult {
  return {
    assignments: [],
    totalCost: 0,
    totalSavings: 0,
    totalTime: 0,
    storeCount: 0,
    quantumTime: 0,
    classicalTime: 0,
    method: 'quantum',
    quantumMetrics: {
      energySchedule: [],
      groundStateProbability: 0,
      tunnelingEvents: 0,
      thermalFlips: 0,
      totalFlips: 0,
      gammaSchedule: [],
      temperatureSchedule: [],
      bestEnergy: 0,
      worstEnergy: 0,
      solutionDiversity: 0,
      reads: [],
    },
    qubo: {
      size: 0,
      numItems,
      numStores,
      totalCombinations: 0,
      nonZeroEntries: 0,
    },
    classicalMethod: 'none',
    classicalEnergy: 0,
    quantumEnergy: 0,
  };
}
