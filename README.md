# FrontendFinanceTracker

Next.js + TypeScript frontend for the FinanceTracker API.

## Structure

- `src/app/` - Routes (`/login`, `/register`, `/dashboard`, `/wallets`, `/transactions`, `/categories`, `/budgets`, `/savings-goals`, `/reports`, `/notifications`)
- `src/components/AuthGuard.tsx` - Auth guard and shared protected navigation
- `src/lib/` - Axios instance with auth interceptors and currency formatter
- `src/service/` - API services (`auth`, `dashboard`, `wallet`, `category`, `transaction`, `budget`, `savings-goal`, `report`, `notification`)
- `src/type/` - TypeScript types for all backend modules

## Run

1. Start FinanceTracker backend on port `3000`.
2. Run frontend on port `3001`:
   ```bash
   npm install
   npm run dev
   ```
