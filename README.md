# FrontendFinanceTracker

Next.js + TypeScript frontend for the FinanceTracker API.

## Structure

- `src/app/` - Routes (`/login`, `/register`, `/dashboard`)
- `src/lib/axios.ts` - Axios instance with auth interceptors
- `src/service/auth.service.ts` - Auth API calls
- `src/type/auth.type.ts` - TypeScript types

## Run

1. Start FinanceTracker backend on port `3000`.
2. Run frontend on port `3001`:
   ```bash
   npm install
   npm run dev
   ```
