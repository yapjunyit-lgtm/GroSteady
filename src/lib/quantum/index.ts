// Store-item optimization (original)
export { buildQUBO, decodeSolution } from './qubo';
export type { OptimizationInput, QUBOMatrix } from './qubo';
export { simulatedQuantumAnnealing, classicalBruteForce } from './annealing';
export type { AnnealingConfig, AnnealingMetrics, AnnealingReadMetrics, AnnealingResult } from './annealing';
export { runQuantumOptimization } from './optimizer';
export type { OptimizerInput, ExtendedOptimizationResult } from './optimizer';

// Recipe-ingredient matching (new)
export { quantumRecipeMatch } from './recipe-matcher';
export type { RecipeMatchInput, QuantumRecipeResult, RecipeScore, RecipeMatchMetrics } from './recipe-matcher';

// AR store route optimization (new)
export { quantumRouteOptimizer } from './route-optimizer';
export type { ItemLocation, RouteResult, RouteMetrics } from './route-optimizer';

// Quantum expiry prediction (new)
export { quantumExpiryPrediction } from './expiry-predictor';
export type { ProduceItem, ExpiryPrediction } from './expiry-predictor';
