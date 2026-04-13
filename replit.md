# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (React Native) with expo-router

## Mobile App (FintechPay)

A Fintech mobile app with neumorphism/soft UI design featuring:

- **Dashboard** - Buy/Sell USD with MXN, balance card with exchange rates, deposit MXN, transaction history
- **Wallet (Billetera)** - Digital card, P2P send/receive, store integrations (Amazon, Walmart, Best Buy, eBay), external payments (PayPal, Upwork, Etsy)
- **Profile (Perfil)** - Biometric/email login, account info, notification settings

### Design System
- Neumorphism style with soft shadows and rounded corners (20px radius)
- Background: #E0E5EC (light gray)
- Primary: #2D7FF9 (blue)
- Destructive: #E74C3C (red)
- Success: #27AE60 (green)
- Font: Inter (400/500/600/700)
- Uses AsyncStorage for local persistence (no backend)

### Key Files
- `artifacts/mobile/constants/colors.ts` - Design tokens
- `artifacts/mobile/context/AppContext.tsx` - App state (balances, transactions, user)
- `artifacts/mobile/components/` - Reusable neumorphic components
- `artifacts/mobile/app/(tabs)/` - Tab screens (index, wallet, profile)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
