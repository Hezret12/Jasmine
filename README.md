# Jasmine — Frontend UI Foundation

Production-quality **UI-only** foundation for a commerce operations SaaS: a public landing site, authentication screens and an admin dashboard. There's no backend yet. Every screen runs on centralized mock data through a thin API layer, so a real REST backend (e.g. Nest.js + PostgreSQL) can be connected later without rewriting pages.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS v4** with CSS-variable design tokens
- **shadcn/ui** (new-york style, on its required `radix-ui` primitives) · **lucide-react** icons
- **React Hook Form** + **Zod** for forms and validation
- **Recharts** for charts · **Sonner** for toasts
- ESLint (`eslint-config-next`)

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

**Demo login:** `admin@jasmine.dev` / `Password123`. Any other combination shows the error state.

## Routes

| Area    | Route                                                              |
| ------- | ------------------------------------------------------------------ |
| Landing | `/`, `/about`, `/contact`                                          |
| Auth    | `/login`, `/forgot-password`                                       |
| Admin   | `/admin/dashboard`                                                 |
|         | `/admin/users`, `/admin/users/create`, `/admin/users/[id]`, `/admin/users/[id]/edit` |
|         | `/admin/products`, `/admin/products/create`, `/admin/products/[id]`, `/admin/products/[id]/edit` |
|         | `/admin/orders`                                                    |
|         | `/admin/settings?tab=general\|profile\|notifications\|security\|billing` |

## Project structure

```
src/
├── app/                      # Routing only — pages are thin and render feature views
│   ├── (landing)/            # Public site (Header + Footer layout)
│   ├── (auth)/               # Split-screen auth layout
│   ├── admin/                # Sidebar + header layout, loading & error boundaries
│   ├── layout.tsx            # Fonts, theme init script, Toaster, TooltipProvider
│   └── globals.css           # ★ Design tokens
├── components/
│   ├── ui/                   # shadcn/ui primitives, restyled via tokens
│   ├── shared/               # App-wide building blocks (SearchInput, FilterSelect,
│   │                         #   DataPagination, ConfirmDialog, StatusBadge, ThemeToggle…)
│   ├── admin/                # Admin shell + Sidebar, Header, PageHeader, DataTable,
│   │                         #   StatCard, EmptyState, RowActions, TableToolbar
│   └── landing/              # Header, Hero, Features, ProductPreview, Benefits, CTA, Footer
├── features/                 # One folder per domain
│   └── users/
│       ├── components/       # Feature UI (list view, form, details, columns)
│       ├── api.ts            # ★ Data access — mock today, REST tomorrow
│       ├── hooks.ts          # useUsers / useUser — what components consume
│       ├── schemas.ts        # Zod form schemas (= future request bodies)
│       ├── constants.ts      # Options, labels, status → badge mapping
│       ├── types.ts
│       └── mockData.ts
│   (auth, products, orders, dashboard, settings, notifications, landing follow the same shape)
├── hooks/                    # Generic hooks (async data, table state, media query, theme…)
├── lib/                      # utils (cn), formatters, constants, api-client, mock helpers
└── config/
    ├── navigation.ts         # ★ Admin sidebar/breadcrumb config with permission keys
    └── site.ts               # Brand name, landing nav, footer links, contact info
```

## Design system

All visual decisions live in `src/app/globals.css`:

- **Colors:** `--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--success`, `--warning`, `--info`, `--border`, `--input`, `--ring`, `--chart-1…5`, `--sidebar-*`
- **Radius:** `--radius`, which derives `rounded-sm … rounded-2xl`
- **Typography:** `text-display`, `text-h1 … text-h4` (size, line height, tracking and weight together)
- **Elevation:** `shadow-xs/sm/md/lg/card`
- **Fonts:** `--font-sans`, `--font-mono` (loaded in `app/layout.tsx`)

Components use semantic utilities only (`bg-primary`, `text-muted-foreground`, `border-border`). Changing the brand color is a one-line edit.

### Applying the Figma design later

1. Update token values in `globals.css` (colors, radius, shadows, type scale) and fonts in `app/layout.tsx`.
2. Adjust component variants in `components/ui/*` (e.g. `buttonVariants`, `badgeVariants`) for shape and state details.
3. Refine composite components (`components/admin`, `components/landing`) for layout and spacing.

Routing, feature modules and data flow stay untouched.

### Dark mode

Full dark palette under `.dark`. The toggle (admin header, landing header, auth screens and **Settings → General → Appearance**) switches themes with a **circular reveal** via the View Transitions API, growing from the clicked button. It falls back to an instant switch when the API is unsupported or the user prefers reduced motion. An inline script applies the saved theme (or the OS preference) before first paint, so there's no flash.

## Data flow & backend integration

```
Page (app/…/page.tsx)  →  Feature view (features/x/components)
                       →  Feature hook (features/x/hooks.ts)
                       →  Feature API (features/x/api.ts)  →  mockData.ts   ← today
                                                           →  REST API      ← later
```

- `api.ts` functions already have their final signatures (`list(params)`, `get(id)`, `create(values)`, `update(id, values)`, `remove(id)`) and return promises with simulated latency, so loading, empty and error states are real.
- Create, edit and delete operate on an **in-memory copy** of the mock data. Changes show up while navigating and reset on reload.
- To connect the backend, replace the body of each API function with `apiClient(...)` from `src/lib/api-client.ts` and set `NEXT_PUBLIC_API_URL` (see `.env.example`). Hooks, views and pages don't change.
- `hooks/use-async-data.ts` is a minimal fetching hook. Swapping it for TanStack Query later only touches `features/*/hooks.ts`.
- `config/navigation.ts` items carry `permission` keys. `filterNavigation(groups, can)` is where role-based access plugs in.

## UX conventions

- **Tables:** search (debounced), filters, sortable columns, pagination with page size, row actions menu. Below `md`, rows render as cards instead of overflowing horizontally.
- **States:** skeletons while loading, dimmed stale data while refetching, empty states (with and without filters), error states with retry, and not-found states for detail pages.
- **Destructive actions** always go through `ConfirmDialog`. Successful actions show a Sonner toast.
- **Forms:** validation on blur and submit, inline messages, a sticky action bar, and disabled Save until something changes (edit mode).
