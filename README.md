# GroSteady — Quantum-Powered Smart Grocery Management

> **A mobile app that uses quantum computing concepts to optimize grocery shopping, reduce food waste, and save money.**

---

## Overview

GroSteady is a React-based mobile web application that demonstrates how **quantum computing algorithms** can solve real-world optimization problems in the grocery domain. The app simulates quantum annealing, kernel methods, and QAOA-inspired approaches entirely in the browser — no quantum hardware needed.

### The Core Problem

When you need to buy **N items** from **M stores** (each with different prices, stock levels, and distances), finding the cheapest combination is a **combinatorial optimization problem** — specifically NP-Hard. With just 15 items and 5 stores, the search space explodes to **5^15 ≈ 30 billion combinations**. Classical computers must check each one sequentially; quantum approaches explore them all simultaneously.

---

## Quantum Concepts Used

| Concept | Application | File |
|---------|-------------|------|
| **QUBO** | Formulating shopping optimization as binary variables | `src/lib/quantum/qubo.ts` |
| **Ising Model** | Mapping QUBO to interacting spin system | `src/lib/quantum/annealing.ts` |
| **Quantum Annealing** | Finding global optimum via adiabatic evolution | `src/lib/quantum/annealing.ts` |
| **Quantum Tunneling** | Escaping local minima through energy barriers | `src/lib/quantum/annealing.ts` |
| **Quantum Kernel Methods** | Expiry date prediction via quantum feature maps | `src/lib/quantum/expiry-predictor.ts` |
| **QAOA (TSP)** | Store route optimization as Traveling Salesman | `src/lib/quantum/route-optimizer.ts` |
| **Quantum Recipe Matching** | Maximum Weighted Coverage via QUBO | `src/lib/quantum/recipe-matcher.ts` |

---

## Tech Stack

- **React 18** + TypeScript
- **Vite** bundler
- **Tailwind CSS** + custom design tokens
- **Framer Motion** animations
- **Recharts** data visualization
- **React Router DOM** navigation

---

## Project Structure

```
src/
├── components/
│   ├── layout/          # PhoneFrame, Header, BottomNav
│   ├── screens/         # All app screens
│   │   ├── Dashboard.tsx
│   │   ├── Inventory.tsx
│   │   ├── Recipes.tsx
│   │   ├── ShoppingList.tsx
│   │   ├── StoreOptimizer.tsx    # Quantum optimization UX
│   │   ├── QuantumExplainer.tsx  # Educational quantum physics modal
│   │   ├── EnergyLandscape.tsx   # Visualization of annealing process
│   │   ├── ARNavigation.tsx
│   │   └── Sustainability.tsx
│   └── ui/              # Reusable UI components
├── lib/
│   └── quantum/         # Quantum algorithm implementations
│       ├── index.ts              # Public API
│       ├── qubo.ts               # QUBO problem formulation
│       ├── annealing.ts          # Simulated quantum annealing
│       ├── optimizer.ts          # High-level store optimizer
│       ├── recipe-matcher.ts     # Quantum recipe selection
│       ├── route-optimizer.ts    # QAOA-inspired TSP solver
│       └── expiry-predictor.ts   # Quantum kernel expiry prediction
├── context/             # React context (state management)
├── data/                # Mock data (inventory, stores, recipes)
├── types/               # TypeScript type definitions
└── theme/               # Design tokens
```

---

## Getting Started

```bash
npm install
npm run dev
```

---

## Documentation

- **[Quantum Concepts Explained](docs/quantum-concepts.md)** — Presentation-ready deep dive into every quantum concept
- **[Quantum Algorithms Technical Reference](docs/quantum-algorithms.md)** — Line-by-line algorithm walkthrough
- **[System Architecture](docs/architecture.md)** — Component tree, data flow, state management
- **[Presentation Outline](docs/presentation-outline.md)** — Slide-by-slide script for presenting this project

---

## Screens

| Screen | Description |
|--------|-------------|
| **Dashboard** | Overview of inventory, expiring items, recipes |
| **Inventory** | Track fridge contents with expiry dates and freshness |
| **Recipes** | AI-matched recipes based on available ingredients |
| **Shopping List** | Manual + auto-generated shopping items |
| **Store Optimizer** | Quantum annealing to find optimal store assignments |
| **AR Navigation** | Optimized in-store route finding (TSP) |
| **Sustainability** | Carbon footprint tracking, achievements, monthly stats |
