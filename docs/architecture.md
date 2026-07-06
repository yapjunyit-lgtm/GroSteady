# GroSteady — System Architecture

> **Component tree, data flow, and state management overview.**

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                        App.tsx                            │
│  ┌────────────────────────────────────────────────────┐  │
│  │              AppContext Provider                     │  │
│  │  ┌──────────────────────────────────────────────┐  │  │
│  │  │            PhoneFrame (Mobile Viewport)       │  │  │
│  │  │  ┌────────────────────────────────────────┐  │  │
│  │  │  │         React Router <Routes>           │  │  │
│  │  │  │                                         │  │  │
│  │  │  │  / → Dashboard                          │  │  │
│  │  │  │  /inventory → Inventory                  │  │  │
│  │  │  │  /recipes → Recipes                      │  │  │
│  │  │  │  /shopping → ShoppingList                │  │  │
│  │  │  │  /optimizer → StoreOptimizer             │  │  │
│  │  │  │  /ar → ARNavigation                      │  │  │
│  │  │  │  /sustainability → Sustainability        │  │  │
│  │  │  └────────────────────────────────────────┘  │  │
│  │  │  ┌────────────────────────────────────────┐  │  │
│  │  │  │           BottomNav                     │  │  │
│  │  │  └────────────────────────────────────────┘  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## Component Tree

```
App
├── PhoneFrame
│   ├── Header
│   │   ├── Title + Subtitle
│   │   └── Action Button (optional)
│   ├── [Screen Component]
│   │   ├── Card
│   │   ├── Badge / QuantumBadge
│   │   ├── Button
│   │   ├── ProgressBar
│   │   ├── ChipFilter
│   │   └── ... screen-specific content
│   ├── BottomNav
│   │   ├── Dashboard tab
│   │   ├── Inventory tab
│   │   ├── Recipes tab
│   │   ├── Shopping tab
│   │   └── Profile tab
│   └── [Modals]
│       ├── QuantumExplainer (educational overlay)
│       └── EnergyLandscape (metrics visualization)
```

---

## Data Flow

### State Management

GroSteady uses **React Context** for global state management.

```
AppContext
├── state
│   ├── user: User
│   ├── inventory: InventoryItem[]
│   ├── recipes: Recipe[]
│   ├── shoppingList: ShoppingItem[]
│   ├── sustainability: SustainabilityStats
│   ├── isOnboardingComplete: boolean
│   └── currentScreen: Screen
│
└── dispatch (actions)
    ├── ADD_TO_INVENTORY
    ├── REMOVE_FROM_INVENTORY
    ├── TOGGLE_SHOPPING_ITEM
    ├── ADD_TO_SHOPPING_LIST
    ├── REMOVE_FROM_SHOPPING_LIST
    ├── UPDATE_INVENTORY_ITEM
    ├── COMPLETE_ONBOARDING
    └── SET_SCREEN
```

### Data Sources

```
Mock Data (src/data/mockData.ts)
    │
    ├── mockUser ──────────→ AppContext (initial state)
    ├── mockInventory ─────→ AppContext (initial state)
    ├── mockRecipes ───────→ AppContext (initial state)
    ├── mockStores ────────→ StoreOptimizer, ARNavigation
    ├── mockShoppingList ──→ AppContext (initial state)
    └── mockSustainability → AppContext (initial state)
```

### Optimization Data Flow

```
StoreOptimizer Screen
    │
    ├── shoppingList (from AppContext)
    ├── mockStores (from mockData)
    │
    ▼
runQuantumOptimization({ shoppingList, stores })
    │
    ├── buildQUBO(input)          ← Constructs QUBO matrix
    │   ├── prices[][]            ← Price of each item at each store
    │   ├── inStock[][]           ← Stock availability
    │   └── storeDistances[]      ← Distance to each store
    │
    ├── simulatedQuantumAnnealing(QUBO)  ← Quantum solver
    │   ├── 200 reads
    │   ├── 300 sweeps per read
    │   └── Returns: solution + metrics
    │
    ├── classicalBruteForce(QUBO)  ← Classical validation
    │
    ├── decodeSolution(state, varMap, input)  ← Extract assignments
    │
    ▼
ExtendedOptimizationResult
    ├── assignments: StoreAssignment[]
    ├── totalCost, totalSavings, totalTime
    ├── quantumMetrics: AnnealingMetrics
    ├── qubo: { size, numItems, numStores, totalCombinations }
    └── classicalEnergy, quantumEnergy
```

### Recipe Matching Data Flow

```
Recipes Screen
    │
    ├── inventory (from AppContext)
    ├── mockRecipes (from mockData)
    │
    ▼
quantumRecipeMatch({ inventory, recipes, maxRecipes, prioritizeExpiring })
    │
    ├── scoreRecipe() for each recipe  ← Waste + cost scoring
    ├── buildRecipeQUBO(scored)        ← Recipe selection QUBO
    ├── runRecipeAnnealing(QUBO)       ← Quantum solver
    ├── classicalGreedyRecipe()        ← Classical comparison
    │
    ▼
QuantumRecipeResult
    ├── selectedRecipes: RecipeScore[]
    ├── ingredientUtilization, wastePrevented
    ├── metrics: { quantumEnergy, classicalEnergy, improvementOverGreedy }
    └── quantumTime, classicalTime
```

---

## Screen Details

### Dashboard
- **Purpose:** Overview of inventory status, expiring items, recipe suggestions
- **Key data:** Inventory items with freshness status, recipe recommendations
- **Visualizations:** Freshness breakdown (pie chart), expiring-soon alerts

### Inventory
- **Purpose:** Full inventory management with categories and expiry tracking
- **Key data:** All inventory items with category, quantity, expiry, freshness
- **Features:** Category filters (vegetables, fruits, dairy, meat, etc.), add/remove items
- **Quantum enhancement:** None directly — feeds data to other quantum features

### Recipes
- **Purpose:** Recipe suggestions based on available inventory
- **Key data:** Recipes matched against inventory
- **Quantum:** `quantumRecipeMatch()` — optimal recipe selection using QUBO annealing
- **Features:** Filter by cook time, difficulty, match percentage

### Shopping List
- **Purpose:** Manage items to buy (manual + auto-generated)
- **Key data:** Shopping items with source tracking (low-stock, recipe, manual)
- **Features:** Check off items, auto-generate from low-stock alerts

### Store Optimizer
- **Purpose:** Quantum-accelerated store-item assignment
- **Quantum:** Full pipeline — QUBO → Ising → Annealing → Solution
- **Phases:**
  1. **Idle:** Problem overview, search space visualization
  2. **Formulating:** 4-step encoding animation (variables → QUBO → Ising → schedule)
  3. **Annealing:** Live progress bar with quantum milestone messages
  4. **Results:** Optimal plan, energy landscape, quantum vs classical comparison
- **Educational:** `QuantumExplainer` modal with 5 physics sections
- **Visualizations:** `EnergyLandscape` — energy convergence chart, annealing schedule, tunneling metrics

### AR Navigation
- **Purpose:** Optimized in-store route finding
- **Quantum:** `quantumRouteOptimizer()` — TSP solving via QAOA-inspired QUBO
- **Features:** Aisle-by-aisle route, estimated walking time

### Sustainability
- **Purpose:** Environmental impact tracking
- **Data:** CO₂ saved, money saved, food saved (monthly breakdown)
- **Visualizations:** Area chart (CO₂), bar chart (money + food), achievements

---

## UI Component Library

| Component | File | Usage |
|-----------|------|-------|
| `Card` | `ui/Card.tsx` | Container with variants: glass, quantum, elevated, default |
| `Button` | `ui/Button.tsx` | Action button with variants: primary, secondary, ghost, quantum |
| `Badge` | `ui/Badge.tsx` | Status label: success, warning, error, info |
| `QuantumBadge` | `ui/QuantumBadge.tsx` | "Quantum-Powered" badge with atom icon |
| `ProgressBar` | `ui/ProgressBar.tsx` | Progress indicator with color variants |
| `ChipFilter` | `ui/ChipFilter.tsx` | Toggle chip for category/status filtering |

---

## Layout Components

| Component | File | Purpose |
|-----------|------|---------|
| `PhoneFrame` | `layout/PhoneFrame.tsx` | 390×844px mobile viewport wrapper |
| `Header` | `layout/Header.tsx` | Screen title + optional action button |
| `BottomNav` | `layout/BottomNav.tsx` | 5-tab navigation bar |

---

## Design System

### Color Tokens

Located in [`src/theme/colors.ts`](../src/theme/colors.ts) and extended in [`tailwind.config.js`](../tailwind.config.js):

- `surface-50`: White (card backgrounds)
- `surface-1000`: Light gray (secondary backgrounds)
- `surface-2000`: Medium gray (hover states)
- `surface-900`: Near-black (primary text)
- `surface-600/700`: Mid-gray (secondary text)
- `surface-400/500`: Light gray (tertiary text)
- `green-400/600`: GroSteady brand green
- `purple-400/600`: Quantum-themed purple (used in all quantum UI elements)
- `amber-500/600`: Warning/expiring colors
- `red-500/600`: Error/expired colors

### Quantum Visual Language

All quantum-related UI uses a consistent visual language:
- **Purple gradients** for quantum-themed cards and badges
- **Atom icon** as the quantum motif
- **Pulsing animations** (`animate-pulse-slow`) on quantum indicators
- **Mono font** for technical values (search space sizes, energy values)
- **Glass variant cards** for metric displays

---

## Build & Development

```bash
# Development
npm run dev          # Start Vite dev server (port 5173)

# Production
npm run build        # TypeScript check + Vite build
npm run preview      # Preview production build

# Tech stack versions
React 18.3           # UI framework
TypeScript 5.5       # Type safety
Vite 5.3             # Bundler
Tailwind CSS 3.4     # Utility CSS
Framer Motion 11     # Animations
Recharts 2.12        # Data visualization
React Router 6.23    # Client-side routing
Lucide React 0.400   # Icon library
```
