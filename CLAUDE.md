# Proofly Frontend — Agent Rules

## Stack
Next.js 14 App Router · TypeScript (strict) · Tailwind CSS · shadcn/ui · Supabase SSR · SWR

## Directory Layout
```
app/
  (auth)/        Public auth pages (login, signup, forgot-password, reset-password)
  (dashboard)/   Protected photographer area — auth-guarded by layout.tsx + middleware.ts
  gallery/[token]/  Public client gallery — no auth required
  api/auth/callback/  Supabase OAuth callback route handler
components/
  ui/            shadcn/ui primitives
  layout/        sidebar, topbar, user-menu
  features/      feature-specific components
hooks/
  use-auth.ts    Supabase session + user
  use-user.ts    Backend user profile (SWR)
  use-toast.ts   Global toast trigger
lib/
  supabase/      client.ts, server.ts
  api.ts         Typed API client (auto-injects auth header)
types/index.ts   All shared TypeScript types
middleware.ts    Route protection
```

---

## HARD RULES

### Auth
Always use `lib/supabase/client.ts` or `lib/supabase/server.ts`.
Never access the Supabase SDK directly in components — use `hooks/use-auth.ts`.
Sessions are stored in cookies (NOT localStorage). Never store tokens in localStorage.

### API calls
Always use `apiClient` from `lib/api.ts` (auto-injects `Authorization: Bearer <token>`).
Never call the backend directly with `fetch`. Use `apiClient.public.*` for unauthenticated routes.

### State management
- `useState` for local UI state
- `SWR` for server data (auto-revalidation, caching)
- No Redux or Zustand

### Components
Use shadcn/ui primitives first. Never add inline styles. Never use CSS modules. Tailwind only.
Always consider loading AND error states when building components.

### Route groups
- `(auth)/` is public — no auth required
- `(dashboard)/` is protected by `middleware.ts` + layout-level auth guard
- `gallery/[token]/` is public — share with clients, no login

### Errors
Show API errors via toast (`use-toast.ts`). Use `ErrorBoundary` for page-level failures.
Global 401 → sign out + redirect to `/login`. Global 429 → toast "Too many requests".

### Types
All shared types in `types/index.ts`. No `any`. Strict TypeScript throughout.

### DO NOT
- Store tokens in localStorage or sessionStorage
- Hardcode API URLs — always use `NEXT_PUBLIC_API_BASE`
- Call Supabase Auth outside `hooks/use-auth.ts`
- Build components without loading and error states
- Import from `lib/auth-api.ts` (deleted — use `lib/api.ts` and Supabase SDK)
