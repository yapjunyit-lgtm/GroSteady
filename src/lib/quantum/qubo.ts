// ===== QUBO Problem Formulation =====
//
// Problem: Given N items on a shopping list and M stores,
// find optimal assignment of items → stores to minimize total cost.
//
// Variables: x[i][s] ∈ {0,1} — item i bought at store s
//
// Objective:
//   min Σ_i Σ_s (price[i][s] × x[i][s])
//     + λ_distance × Σ_i Σ_s (distance[s] × x[i][s])
//     + λ_store × Σ_s (used[s])  [penalty for visiting too many stores]
//
// Constraints (penalty):
//   1. Each item must be bought exactly once:
//      P × Σ_i (1 - Σ_s x[i][s])²
//   2. Items can only be bought at stores where in stock:
//      P × Σ_i Σ_s (x[i][s] × (1 - inStock[i][s]))

export interface OptimizationInput {
  itemIds: string[];
  itemNames: string[];
  storeIds: string[];
  storeNames: string[];
  prices: number[][];       // prices[i][s] = price of item i at store s
  inStock: boolean[][];     // inStock[i][s] = is item i available at store s
  storeDistances: number[]; // distance[s] in km
}

export interface QUBOMatrix {
  size: number;
  Q: number[][];           // QUBO matrix
  varMap: Map<number, { itemIndex: number; storeIndex: number }>;
}

/**
 * Builds the QUBO matrix for the shopping optimization problem.
 */
export function buildQUBO(input: OptimizationInput): QUBOMatrix {
  const { itemIds, storeIds, prices, inStock, storeDistances } = input;
  const N = itemIds.length; // number of items
  const M = storeIds.length; // number of stores
  const numVars = N * M;

  // Map from flat variable index to (itemIndex, storeIndex)
  const varMap = new Map<number, { itemIndex: number; storeIndex: number }>();
  for (let i = 0; i < N; i++) {
    for (let s = 0; s < M; s++) {
      varMap.set(i * M + s, { itemIndex: i, storeIndex: s });
    }
  }

  // Initialize QUBO matrix
  const Q: number[][] = Array.from({ length: numVars }, () => new Array(numVars).fill(0));

  // Weight parameters
  const PENALTY = 100;       // constraint penalty weight
  const LAMBDA_DIST = 2;     // distance penalty per km
  const LAMBDA_STORE = 5;    // penalty for using an additional store

  for (let i = 0; i < N; i++) {
    for (let s = 0; s < M; s++) {
      const idx = i * M + s;

      // === Linear terms (diagonal) ===
      // Cost of buying item i at store s
      const itemCost = prices[i]?.[s] ?? 999;
      const distCost = LAMBDA_DIST * storeDistances[s] * (1 / N); // distribute distance cost
      const stockPenalty = inStock[i]?.[s] ? 0 : PENALTY;

      // Q[i][i] = linear coefficient
      Q[idx][idx] = itemCost + distCost + stockPenalty - 2 * PENALTY;

      // === Quadratic terms ===
      // Constraint: item bought exactly once: -2P × x_i_a × x_i_b for a ≠ b
      for (let s2 = s + 1; s2 < M; s2++) {
        const idx2 = i * M + s2;
        Q[idx][idx2] = 2 * PENALTY;
        Q[idx2][idx] = 2 * PENALTY;
      }

      // Store usage penalty interaction
      for (let i2 = i + 1; i2 < N; i2++) {
        const idx3 = i2 * M + s;
        Q[idx][idx3] += LAMBDA_STORE / N;
        Q[idx3][idx] += LAMBDA_STORE / N;
      }
    }
  }

  return { size: numVars, Q, varMap };
}

/**
 * Extract solution from binary vector back to store assignments.
 */
export function decodeSolution(
  solution: number[],
  varMap: Map<number, { itemIndex: number; storeIndex: number }>,
  input: OptimizationInput
) {
  const { itemIds, itemNames, storeIds, storeNames, prices } = input;
  const assignments: Map<string, { itemName: string; price: number }[]> = new Map();

  for (let v = 0; v < solution.length; v++) {
    if (solution[v] === 1) {
      const { itemIndex, storeIndex } = varMap.get(v)!;
      const storeId = storeIds[storeIndex];
      if (!assignments.has(storeId)) {
        assignments.set(storeId, []);
      }
      assignments.get(storeId)!.push({
        itemName: itemNames[itemIndex],
        price: prices[itemIndex]?.[storeIndex] ?? 0,
      });
    }
  }

  return assignments;
}
