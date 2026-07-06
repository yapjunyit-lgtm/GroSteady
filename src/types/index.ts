// ===== Inventory Types =====
export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  expiryDate: string;
  dateAdded: string;
  freshness: 'fresh' | 'expiring-soon' | 'expired';
  image?: string;
}

export type Category =
  | 'vegetables'
  | 'fruits'
  | 'dairy'
  | 'meat'
  | 'seafood'
  | 'grains'
  | 'condiments'
  | 'beverages'
  | 'snacks'
  | 'frozen';

export const CATEGORY_LABELS: Record<Category, string> = {
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  dairy: 'Dairy & Eggs',
  meat: 'Meat & Poultry',
  seafood: 'Seafood',
  grains: 'Grains & Pasta',
  condiments: 'Condiments',
  beverages: 'Beverages',
  snacks: 'Snacks',
  frozen: 'Frozen',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  vegetables: '🥬',
  fruits: '🍎',
  dairy: '🥛',
  meat: '🥩',
  seafood: '🐟',
  grains: '🌾',
  condiments: '🧂',
  beverages: '🥤',
  snacks: '🍪',
  frozen: '❄️',
};

// ===== Recipe Types =====
export interface Recipe {
  id: string;
  name: string;
  description: string;
  image: string;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  servings: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  matchPercentage: number;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  owned: boolean;
}

// ===== Store Types =====
export interface Store {
  id: string;
  name: string;
  logo: string;
  distance: number;
  address: string;
  items: StoreItem[];
}

export interface StoreItem {
  itemId: string;
  itemName: string;
  price: number;
  inStock: boolean;
  originalPrice?: number;
}

// ===== Shopping List Types =====
export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: Category;
  checked: boolean;
  source: 'low-stock' | 'recipe' | 'manual';
}

// ===== Optimization Types =====
export interface OptimizationResult {
  assignments: StoreAssignment[];
  totalCost: number;
  totalSavings: number;
  totalTime: number;
  storeCount: number;
  quantumTime: number;
  classicalTime: number;
  method: 'quantum' | 'classical';
}

export interface StoreAssignment {
  storeId: string;
  storeName: string;
  items: AssignedItem[];
  subtotal: number;
  savings: number;
}

export interface AssignedItem {
  itemName: string;
  price: number;
  originalPrice?: number;
}

// ===== AR Navigation Types =====
export interface StoreLocation {
  id: string;
  name: string;
  shelf: string;
  aisle: string;
  x: number;
  y: number;
}

// ===== Sustainability Types =====
export interface SustainabilityStats {
  totalCO2Saved: number;
  totalMoneySaved: number;
  totalFoodSaved: number;
  monthlyData: MonthlySustainability[];
  achievements: Achievement[];
}

export interface MonthlySustainability {
  month: string;
  co2Saved: number;
  moneySaved: number;
  foodSaved: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
}

// ===== User Types =====
export interface User {
  name: string;
  email: string;
  household: string;
  members: number;
  avatar: string;
}

// ===== Navigation Types =====
export type Screen =
  | 'dashboard'
  | 'inventory'
  | 'recipes'
  | 'shopping'
  | 'optimizer'
  | 'ar'
  | 'sustainability';
