import { useState } from 'react';
import { Atom, Sparkles, Zap, TrendingUp, Cpu } from 'lucide-react';
import { quantumRecipeMatch } from '../../lib/quantum';
import type { QuantumRecipeResult } from '../../lib/quantum';
import QuantumBadge from '../ui/QuantumBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChefHat, ShoppingCart, Check, X, Plus, ArrowLeft, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import type { Recipe } from '../../types';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

export default function Recipes() {
  const { state, dispatch } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [quantumMealPlan, setQuantumMealPlan] = useState<QuantumRecipeResult | null>(null);
  const [isComputingPlan, setIsComputingPlan] = useState(false);
  const { playClick, playQuantum, playSuccess } = useSound();

  const handleQuantumMealPlan = async () => {
    playQuantum();
    setIsComputingPlan(true);
    await new Promise(r => setTimeout(r, 1200));
    const result = quantumRecipeMatch({
      inventory: state.inventory,
      recipes: state.recipes,
      maxRecipes: 4,
      prioritizeExpiring: true,
    });
    setQuantumMealPlan(result);
    setIsComputingPlan(false);
    playSuccess();
  };
  const [filter, setFilter] = useState<'all' | 'high-match'>('all');

  const { recipes } = state;

  const filtered = filter === 'high-match'
    ? recipes.filter((r) => r.matchPercentage >= 75)
    : recipes;

  const sortedRecipes = [...filtered].sort((a, b) => b.matchPercentage - a.matchPercentage);

  const handleAddToShoppingList = (recipe: Recipe) => {
    const missing = recipe.ingredients
      .filter((ing) => !ing.owned)
      .map((ing) => ({
        id: `rec-${recipe.id}-${ing.name}`,
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        category: 'condiments' as const,
        checked: false,
        source: 'recipe' as const,
      }));
    dispatch({ type: 'ADD_ITEMS_FROM_RECIPE', payload: missing });
  };

  // Recipe detail view
  if (selectedRecipe) {
    const ownedCount = selectedRecipe.ingredients.filter((i) => i.owned).length;
    const totalCount = selectedRecipe.ingredients.length;

    return (
      <div className="h-full flex flex-col bg-white">
        <Header
          title={selectedRecipe.name}
          showBack
          action={
            <Badge variant={selectedRecipe.matchPercentage >= 80 ? 'success' : 'warning'}>
              {selectedRecipe.matchPercentage}% match
            </Badge>
          }
        />

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4">
          {/* Recipe header */}
          <div className="text-center py-4">
            <span className="text-7xl block mb-4">{selectedRecipe.image}</span>
            <p className="text-surface-600 text-sm px-4">{selectedRecipe.description}</p>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="flex items-center gap-1.5 text-surface-600 text-xs">
                <Clock size={14} />
                {selectedRecipe.cookTime} min
              </div>
              <div className="flex items-center gap-1.5 text-surface-600 text-xs">
                <ChefHat size={14} />
                {selectedRecipe.difficulty}
              </div>
              <div className="flex items-center gap-1.5 text-surface-600 text-xs">
                <Star size={14} />
                {selectedRecipe.servings} servings
              </div>
            </div>
          </div>

          {/* Ingredients match bar */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <span className="text-surface-900 text-sm font-semibold">Ingredients</span>
              <span className="text-surface-600 text-xs">{ownedCount}/{totalCount} on hand</span>
            </div>
            <ProgressBar value={ownedCount} max={totalCount} color="green" size="md" />
            <div className="mt-3 space-y-2">
              {selectedRecipe.ingredients.map((ing) => (
                <div
                  key={ing.name}
                  className={`flex items-center justify-between py-1.5 px-3 rounded-lg ${
                    ing.owned ? 'bg-gro-50' : 'bg-surface-1000'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {ing.owned
                      ? <Check size={14} className="text-gro-600" />
                      : <X size={14} className="text-surface-400" />
                    }
                    <span className={`text-sm ${ing.owned ? 'text-surface-900' : 'text-surface-500'}`}>
                      {ing.name}
                    </span>
                  </div>
                  <span className="text-xs text-surface-500">{ing.quantity} {ing.unit}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Instructions */}
          <Card>
            <h3 className="text-surface-900 text-sm font-semibold mb-3">Instructions</h3>
            <ol className="space-y-3">
              {selectedRecipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-gro-600 text-white text-xs flex items-center justify-center flex-shrink-0 font-semibold">
                    {i + 1}
                  </span>
                  <span className="text-surface-700 text-sm">{step}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        {/* Bottom action */}
        <div className="absolute bottom-6 left-0 right-0 px-5 z-40">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => handleAddToShoppingList(selectedRecipe)}
          >
            <ShoppingCart size={18} />
            Add Missing Items to Cart
          </Button>
        </div>
      </div>
    );
  }

  // Recipe list view
  return (
    <div className="h-full flex flex-col bg-white">
      <Header
        title="AI Recipes"
        subtitle={`${recipes.length} suggestions based on your fridge`}
      />

      {/* Filter tabs */}
      <div className="px-5 mb-4 flex gap-2">
        {[
          { key: 'all', label: 'All Recipes' },
          { key: 'high-match', label: 'High Match (75%+)' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => {
              playClick();
              setFilter(f.key as 'all' | 'high-match');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
              filter === f.key
                ? 'bg-gro-600 text-white'
                : 'bg-surface-1000 text-surface-600 hover:bg-surface-2000'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Quantum Meal Plan button */}
      <div className="px-5 mb-4">
        <button
          onClick={handleQuantumMealPlan}
          disabled={isComputingPlan}
          className="w-full flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-300 hover:border-purple-400 transition-all disabled:opacity-50"
        >
          {isComputingPlan ? (
            <>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
              </div>
              <div className="text-left flex-1">
                <p className="text-purple-600 text-sm font-semibold">Quantum processing...</p>
                <p className="text-surface-500 text-xs">Finding optimal recipe combination</p>
              </div>
            </>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Atom size={20} className="text-purple-400" />
              </div>
              <div className="text-left flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-surface-900 text-sm font-semibold">Quantum Meal Plan</p>
                  <QuantumBadge size="sm" />
                </div>
                <p className="text-surface-600 text-xs">
                  Find optimal recipes to use expiring ingredients & minimize waste
                </p>
              </div>
              <Sparkles size={16} className="text-purple-400" />
            </>
          )}
        </button>
      </div>

      {/* Quantum Meal Plan Results */}
      {quantumMealPlan && (
        <div className="px-5 mb-4">
          <div className="rounded-2xl bg-purple-50 border border-purple-300 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-purple-400" />
                <span className="text-surface-900 font-semibold text-sm">Optimal Meal Plan</span>
                <QuantumBadge size="sm" />
              </div>
              <button
                onClick={() => setQuantumMealPlan(null)}
                className="text-surface-500 text-xs hover:text-surface-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-surface-10000 rounded-lg p-2 text-center">
                <p className="text-purple-600 text-lg font-bold">{quantumMealPlan.selectedRecipes.length}</p>
                <p className="text-surface-500 text-[9px]">Recipes Selected</p>
              </div>
              <div className="bg-surface-10000 rounded-lg p-2 text-center">
                <p className="text-green-400 text-lg font-bold">{quantumMealPlan.ingredientUtilization}%</p>
                <p className="text-surface-500 text-[9px]">Ingredients Used</p>
              </div>
              <div className="bg-surface-10000 rounded-lg p-2 text-center">
                <p className="text-amber-600 text-lg font-bold">{quantumMealPlan.wastePrevented}kg</p>
                <p className="text-surface-500 text-[9px]">Waste Prevented</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-1.5">
                <Atom size={12} className="text-purple-400" />
                <span className="text-surface-600">Quantum: {quantumMealPlan.quantumTime}ms</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Cpu size={12} className="text-surface-500" />
                <span className="text-surface-500">Classical: {quantumMealPlan.classicalTime}ms</span>
              </div>
              {quantumMealPlan.metrics.improvementOverGreedy > 0 && (
                <div className="flex items-center gap-1.5">
                  <TrendingUp size={12} className="text-green-400" />
                  <span className="text-green-400">+{quantumMealPlan.metrics.improvementOverGreedy} points</span>
                </div>
              )}
            </div>

            <p className="text-surface-500 text-[11px] leading-relaxed">
              Quantum annealing selected these {quantumMealPlan.selectedRecipes.length} recipes to maximize
              use of your {quantumMealPlan.metrics.expiringCount} expiring items.
              {quantumMealPlan.metrics.improvementOverGreedy > 0
                ? ` This is ${quantumMealPlan.metrics.improvementOverGreedy} points better than the classical greedy approach.`
                : ''}
            </p>
          </div>
        </div>
      )}

      {/* Recipe cards */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-3">
        <AnimatePresence mode="wait">
          {sortedRecipes.map((recipe, i) => (
            <motion.div
              key={recipe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card
                onClick={() => setSelectedRecipe(recipe)}
                className="flex items-center gap-4 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-2xl bg-surface-1000 flex items-center justify-center text-4xl flex-shrink-0">
                  {recipe.image}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-surface-900 font-semibold text-sm truncate">{recipe.name}</h3>
                    <Badge variant={recipe.matchPercentage >= 80 ? 'success' : 'warning'}>
                      {recipe.matchPercentage}%
                    </Badge>
                  </div>
                  <p className="text-surface-500 text-xs line-clamp-1 mb-2">{recipe.description}</p>
                  <div className="flex items-center gap-3 text-surface-500 text-[11px]">
                    <span className="flex items-center gap-1"><Clock size={11} />{recipe.cookTime}m</span>
                    <span className="flex items-center gap-1"><ChefHat size={11} />{recipe.difficulty}</span>
                    <span className="flex items-center gap-1">
                      {recipe.ingredients.filter((i) => i.owned).length}/{recipe.ingredients.length} items
                    </span>
                  </div>
                </div>
                <ArrowLeft size={16} className="text-surface-400 rotate-180 flex-shrink-0" />
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
}
