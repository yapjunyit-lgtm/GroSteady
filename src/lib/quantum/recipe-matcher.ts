// ===== Quantum Recipe-Ingredient Matcher =====
//
// PROBLEM: Given a fridge inventory (with expiration urgency weights)
// and a database of recipes, find the optimal set of recipes that:
//   (a) Maximizes usage of expiring-soon ingredients
//   (b) Minimizes additional purchases needed
//   (c) Respects dietary preferences and cook-time constraints
//
// This is a Maximum Weighted Coverage problem (NP-hard).
// As the number of recipes grows, classical greedy algorithms
// miss the global optimum. Quantum annealing solves this as QUBO.
//
// QUBO FORMULATION:
//   Variables: r[i] ∈ {0,1} — include recipe i in meal plan
//   Objective: maximize Σᵢ (score[i] × r[i]) − λ × Σᵢⱼ (overlap[i][j] × r[i] × r[j])
//     where overlap penalizes recipes competing for same ingredients
//   Constraint: Σᵢ r[i] ≤ maxRecipes (optional cardinality constraint)

import type { Recipe, InventoryItem } from '../../types';

export interface RecipeMatchInput {
  inventory: InventoryItem[];
  recipes: Recipe[];
  maxRecipes?: number;
  prioritizeExpiring: boolean;
}

export interface QuantumRecipeResult {
  selectedRecipes: RecipeScore[];
  totalScore: number;
  ingredientUtilization: number;   // % of expiring ingredients used
  wastePrevented: number;          // estimated kg of food saved from waste
  quantumTime: number;
  classicalTime: number;
  metrics: RecipeMatchMetrics;
}

export interface RecipeScore {
  recipe: Recipe;
  score: number;
  expiringIngredientsUsed: string[];
  missingIngredients: string[];
  wasteScore: number;   // how much waste this recipe prevents
  costScore: number;    // how cheap (few missing ingredients)
}

export interface RecipeMatchMetrics {
  recipeCount: number;
  ingredientCount: number;
  expiringCount: number;
  searchSpaceSize: number;
  quantumEnergy: number;
  classicalEnergy: number;
  improvementOverGreedy: number;
}

/**
 * Score a single recipe against the current inventory, weighted by expiration urgency.
 */
function scoreRecipe(recipe: Recipe, inventory: InventoryItem[]): RecipeScore {
  const now = Date.now();
  const expiringIngredientsUsed: string[] = [];
  const missingIngredients: string[] = [];

  let wasteScore = 0;
  let costScore = 0;

  for (const ing of recipe.ingredients) {
    const invItem = inventory.find(
      (i) => i.name.toLowerCase().includes(ing.name.toLowerCase()) ||
             ing.name.toLowerCase().includes(i.name.toLowerCase())
    );

    if (invItem && invItem.freshness !== 'expired') {
      // Ingredient found! Higher score for using expiring items
      const daysUntilExpiry = Math.ceil(
        (new Date(invItem.expiryDate).getTime() - now) / (1000 * 60 * 60 * 24)
      );

      if (daysUntilExpiry <= 3) {
        // Urgent: expiring soon — high value to use
        wasteScore += 3;
        expiringIngredientsUsed.push(invItem.name);
      } else if (daysUntilExpiry <= 7) {
        wasteScore += 1.5;
      } else {
        wasteScore += 0.5;
      }
      costScore += 1; // Ingredient available = no purchase needed
    } else {
      // Missing ingredient — cost penalty
      missingIngredients.push(ing.name);
      costScore -= 0.5;
    }
  }

  // Normalize scores
  const totalPossible = recipe.ingredients.length * 3;
  const normalizedWaste = totalPossible > 0 ? (wasteScore / totalPossible) * 100 : 0;
  const normalizedCost = recipe.ingredients.length > 0
    ? (costScore / recipe.ingredients.length) * 100
    : 0;

  return {
    recipe,
    score: Math.round((normalizedWaste * 0.7 + normalizedCost * 0.3) * 10) / 10,
    expiringIngredientsUsed,
    missingIngredients,
    wasteScore: Math.round(normalizedWaste * 10) / 10,
    costScore: Math.round(normalizedCost * 10) / 10,
  };
}

/**
 * Build QUBO for recipe selection optimization.
 *
 * We want to select recipes that maximize total score while
 * penalizing recipes that compete for the same ingredients.
 */
function buildRecipeQUBO(scoredRecipes: RecipeScore[], maxRecipes: number) {
  const N = scoredRecipes.length;
  const size = N;

  // QUBO: minimize (so negate scores)
  const Q: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  const PENALTY_OVERLAP = 15;
  const PENALTY_CARDINALITY = 50;

  for (let i = 0; i < N; i++) {
    // Linear term: negated score (higher score → lower energy)
    Q[i][i] = -scoredRecipes[i].score;

    // Cardinality penalty: (Σr[i] − K)² expansion
    Q[i][i] += PENALTY_CARDINALITY * (1 - 2 * maxRecipes);

    for (let j = i + 1; j < N; j++) {
      // Overlap penalty: recipes sharing same expiring ingredients
      const shared = scoredRecipes[i].expiringIngredientsUsed.filter(
        (ing) => scoredRecipes[j].expiringIngredientsUsed.includes(ing)
      );
      const overlapPenalty = shared.length * PENALTY_OVERLAP;

      Q[i][j] = overlapPenalty + 2 * PENALTY_CARDINALITY;
      Q[j][i] = overlapPenalty + 2 * PENALTY_CARDINALITY;
    }
  }

  return { size, Q };
}

/**
 * Quantum-inspired recipe selection using simulated annealing.
 */
export function quantumRecipeMatch(input: RecipeMatchInput): QuantumRecipeResult {
  const { inventory, recipes, maxRecipes = 5, prioritizeExpiring } = input;

  const now = Date.now();
  const expiringItems = inventory.filter(
    (i) => i.freshness === 'expiring-soon' || i.freshness === 'expired'
  );

  // Score all recipes
  const qScoreStart = performance.now();
  const scored = recipes.map((r) => scoreRecipe(r, inventory));
  const sortedByScore = [...scored].sort((a, b) => b.score - a.score);

  // === QUANTUM APPROACH: Build QUBO and solve via annealing ===
  const qubo = buildRecipeQUBO(scored, maxRecipes);
  const qStart = performance.now();

  // Simulated quantum annealing
  const { solution, energy: quantumEnergy } = runRecipeAnnealing(qubo);
  const quantumTime = performance.now() - qStart;

  // === CLASSICAL GREEDY APPROACH (for comparison) ===
  const cStart = performance.now();
  const greedySelection = classicalGreedyRecipe(sortedByScore, maxRecipes);
  const classicalTime = performance.now() - cStart;

  // Decode quantum solution
  const selectedIndices = solution
    .map((v: number, i: number) => (v === 1 ? i : -1))
    .filter((i: number) => i >= 0);

  const selectedRecipes = selectedIndices.map((i: number) => scored[i]);

  // If quantum found nothing (all zeros), fall back to top-K by score
  if (selectedRecipes.length === 0) {
    selectedRecipes.push(...sortedByScore.slice(0, maxRecipes));
  }

  // Calculate metrics
  const totalScore = selectedRecipes.reduce((sum, r) => sum + r.score, 0);
  const greedyScore = greedySelection.reduce((sum, r) => sum + r.score, 0);

  const allExpiringUsed = new Set<string>();
  for (const r of selectedRecipes) {
    for (const ing of r.expiringIngredientsUsed) {
      allExpiringUsed.add(ing);
    }
  }
  const ingredientUtilization = expiringItems.length > 0
    ? (allExpiringUsed.size / expiringItems.length) * 100
    : 100;

  const wastePrevented = allExpiringUsed.size * 0.25; // ~250g per ingredient saved

  return {
    selectedRecipes,
    totalScore,
    ingredientUtilization: Math.round(ingredientUtilization),
    wastePrevented: Math.round(wastePrevented * 10) / 10,
    quantumTime: Math.round(quantumTime),
    classicalTime: Math.round(classicalTime),
    metrics: {
      recipeCount: recipes.length,
      ingredientCount: inventory.length,
      expiringCount: expiringItems.length,
      searchSpaceSize: 1 << Math.min(recipes.length, 20),
      quantumEnergy,
      classicalEnergy: greedyScore,
      improvementOverGreedy: Math.round((totalScore - greedyScore) * 10) / 10,
    },
  };
}

/**
 * Simplified quantum annealing for recipe QUBO.
 */
function runRecipeAnnealing(qubo: { size: number; Q: number[][] }) {
  const { size, Q } = qubo;
  const numReads = 50;
  const numSweeps = 150;

  let bestSolution: number[] = [];
  let bestEnergy = Infinity;

  for (let read = 0; read < numReads; read++) {
    const state: number[] = new Array(size).fill(0);
    const gamma0 = 3.0;
    const temp = 0.08;

    for (let sweep = 0; sweep < numSweeps; sweep++) {
      const progress = sweep / numSweeps;
      const gamma = gamma0 * (1 - progress);
      const t = temp * (1 - progress * 0.9);

      for (let i = 0; i < size; i++) {
        let localField = Q[i][i];
        for (let j = 0; j < size; j++) {
          if (i !== j) localField += Q[i][j] * state[j];
        }

        const spinFactor = state[i] === 0 ? 1 : -1;
        const deltaClassical = spinFactor * localField;
        const quantumFluctuation = gamma * (Math.random() * 2 - 1);
        const effectiveDelta = deltaClassical + quantumFluctuation;

        if (effectiveDelta < 0 || (t > 1e-10 && Math.random() < Math.exp(-effectiveDelta / t))) {
          state[i] = state[i] === 0 ? 1 : 0;
        }
      }
    }

    let energy = 0;
    for (let i = 0; i < size; i++) {
      energy += Q[i][i] * state[i];
      for (let j = i + 1; j < size; j++) {
        energy += Q[i][j] * state[i] * state[j];
      }
    }

    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestSolution = [...state];
    }
  }

  return { solution: bestSolution, energy: bestEnergy };
}

/**
 * Classical greedy recipe selection for comparison.
 */
function classicalGreedyRecipe(scored: RecipeScore[], maxRecipes: number): RecipeScore[] {
  const selected: RecipeScore[] = [];
  const usedIngredients = new Set<string>();

  for (const recipe of scored) {
    if (selected.length >= maxRecipes) break;

    // Check overlap
    const newIngredients = recipe.expiringIngredientsUsed.filter(
      (ing) => !usedIngredients.has(ing)
    );

    if (newIngredients.length > 0 || recipe.missingIngredients.length === 0) {
      selected.push(recipe);
      for (const ing of recipe.expiringIngredientsUsed) {
        usedIngredients.add(ing);
      }
    }
  }

  // If still empty, take top by score
  if (selected.length === 0) {
    selected.push(...scored.slice(0, maxRecipes));
  }

  return selected;
}
