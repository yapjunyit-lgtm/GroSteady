import React, { createContext, useContext, useReducer, type Dispatch } from 'react';
import type {
  InventoryItem,
  Recipe,
  ShoppingItem,
  OptimizationResult,
  Screen,
} from '../types';
import {
  mockInventory,
  mockRecipes,
  mockShoppingList,
  mockSustainability,
  mockUser,
} from '../data/mockData';

// ===== STATE =====
interface AppState {
  screen: Screen;
  inventory: InventoryItem[];
  recipes: Recipe[];
  shoppingList: ShoppingItem[];
  optimizationResult: OptimizationResult | null;
  sustainability: typeof mockSustainability;
  user: typeof mockUser;
  isOnboardingComplete: boolean;
  selectedRecipe: Recipe | null;
}

const initialState: AppState = {
  screen: 'dashboard',
  inventory: mockInventory,
  recipes: mockRecipes,
  shoppingList: mockShoppingList,
  optimizationResult: null,
  sustainability: mockSustainability,
  user: mockUser,
  isOnboardingComplete: false,
  selectedRecipe: null,
};

// ===== ACTIONS =====
type Action =
  | { type: 'SET_SCREEN'; payload: Screen }
  | { type: 'TOGGLE_SHOPPING_ITEM'; payload: string }
  | { type: 'ADD_SHOPPING_ITEM'; payload: ShoppingItem }
  | { type: 'REMOVE_SHOPPING_ITEM'; payload: string }
  | { type: 'SET_OPTIMIZATION_RESULT'; payload: OptimizationResult }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'SELECT_RECIPE'; payload: Recipe | null }
  | { type: 'ADD_ITEMS_FROM_RECIPE'; payload: ShoppingItem[] }
  | { type: 'UPDATE_INVENTORY_ITEM'; payload: InventoryItem };

// ===== REDUCER =====
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };

    case 'TOGGLE_SHOPPING_ITEM':
      return {
        ...state,
        shoppingList: state.shoppingList.map((item) =>
          item.id === action.payload ? { ...item, checked: !item.checked } : item
        ),
      };

    case 'ADD_SHOPPING_ITEM':
      return {
        ...state,
        shoppingList: [...state.shoppingList, action.payload],
      };

    case 'REMOVE_SHOPPING_ITEM':
      return {
        ...state,
        shoppingList: state.shoppingList.filter((item) => item.id !== action.payload),
      };

    case 'SET_OPTIMIZATION_RESULT':
      return { ...state, optimizationResult: action.payload };

    case 'COMPLETE_ONBOARDING':
      return { ...state, isOnboardingComplete: true };

    case 'SELECT_RECIPE':
      return { ...state, selectedRecipe: action.payload };

    case 'ADD_ITEMS_FROM_RECIPE': {
      const existingNames = new Set(state.shoppingList.map((i) => i.name.toLowerCase()));
      const newItems = action.payload.filter(
        (item) => !existingNames.has(item.name.toLowerCase())
      );
      return {
        ...state,
        shoppingList: [...state.shoppingList, ...newItems],
      };
    }

    case 'UPDATE_INVENTORY_ITEM':
      return {
        ...state,
        inventory: state.inventory.map((item) =>
          item.id === action.payload.id ? action.payload : item
        ),
      };

    default:
      return state;
  }
}

// ===== CONTEXT =====
interface AppContextType {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
