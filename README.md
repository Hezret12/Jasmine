# Mizemez Lezzet · JASMÍN — Frontend

Production-quality **UI-only** frontend for the JASMÍN iced-tea brand by Mizemez Lezzet: a bilingual (RU / TK) public site, authentication screens and an admin that works as the site's content panel (products, news, site texts). There's no backend yet. Every screen runs on centralized mock data through a thin API layer, so a real REST backend (e.g. Nest.js + PostgreSQL) can be connected later without rewriting pages.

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

**Demo login:** `admin@mizemez.com` / `Password123`. Any other combination shows the error state.

## Routes

| Area    | Route                                                              |
| ------- | ------------------------------------------------------------------ |
| Site    | `/` → `/ru`; `/{ru,tk}`, `/{ru,tk}/catalog`, `/about`, `/about-us`, `/news`, `/news/[slug]`, `/contacts` |
| SEO     | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`             |
| Auth    | `/login`, `/forgot-password`                                       |
| Admin   | `/admin/dashboard` |
|         | `/admin/products`, `/admin/products/create`, `/admin/products/[slug]/edit` |
|         | `/admin/news`, `/admin/news/create`, `/admin/news/[slug]/edit` |
|         | `/admin/content?section=home|flavours|about|about-us|news|contacts|navigation|seo` |
|         | `/admin/users`, `/admin/users/create`, `/admin/users/[id]`, `/admin/users/[id]/edit` |
|         | `/admin/settings?tab=general|profile|security` |

## Project structure

```
src/
├── app/                      # Routing only — pages are thin and render feature views
│   ├── [locale]/             # Public site, statically generated per language
│   ├── (auth)/               # Split-screen auth layout
│   ├── admin/                # Sidebar + header layout, loading & error boundaries
│   ├── global-not-found.tsx  # 404 (each area above is its own root layout)
│   ├── sitemap.ts · robots.ts · manifest.ts
│   └── globals.css           # ★ Design tokens
├── components/
│   ├── ui/                   # shadcn/ui primitives, restyled via tokens
│   ├── shared/               # App-wide building blocks (SearchInput, FilterSelect,
│   │                         #   DataPagination, ConfirmDialog, StatusBadge, ThemeToggle…)
│   ├── admin/                # Admin shell + Sidebar, Header, PageHeader, DataTable,
│   │                         #   StatCard, EmptyState, RowActions, TableToolbar
│   └── site/                 # Public site: SiteHeader, SiteFooter, cards, sections,
│                             #   IceBackground / BubbleField canvases, RevealObserver
├── features/                 # One folder per domain
│   └── users/
│       ├── components/       # Feature UI (list view, form, details, columns)
│       ├── api.ts            # ★ Data access — mock today, REST tomorrow
│       ├── hooks.ts          # useUsers / useUser — what components consume
│       ├── schemas.ts        # Zod form schemas (= future request bodies)
│       ├── constants.ts      # Options, labels, status → badge mapping
│       ├── types.ts
│       └── mockData.ts
│   (auth, dashboard, settings follow the same shape)
│   catalog/ · news/          # Shared by the public site and the admin (Products, News)
│   content/                  # Site-content editor over the i18n dictionaries
│   distributors/ · contact/  # Public site only
├── i18n/                     # ★ Locale config + RU / TK dictionaries (all public copy)
├── hooks/                    # Generic hooks (async data, table state, media query, theme…)
├── lib/                      # utils (cn), formatters, constants, api-client, mock helpers,
│                             #   seo.ts (metadata + JSON-LD builders), fonts.ts
└── config/
    ├── navigation.ts         # ★ Admin sidebar/breadcrumb config with permission keys
    └── site.ts               # Brand, domain, contact details, public navigation
```

## Design system

All visual decisions live in `src/app/globals.css`:

- **Colors:** `--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--success`, `--warning`, `--info`, `--border`, `--input`, `--ring`, `--chart-1…5`, `--sidebar-*`
- **Radius:** `--radius`, which derives `rounded-sm … rounded-2xl`
- **Typography:** `text-display`, `text-h1 … text-h4` (size, line height, tracking and weight together)
- **Elevation:** `shadow-xs/sm/md/lg/card`
- **Fonts:** `--font-sans` (Inter), `--font-heading` (Cormorant Garamond, used by `h1–h3` and `font-heading`), `--font-mono` — loaded in `lib/fonts.ts`
- **Brand extras:** `--leaf` (tea-leaf green), `glass`, `animate-drift`, `animate-float` and the `.reveal` scroll animation

Components use semantic utilities only (`bg-primary`, `text-muted-foreground`, `border-border`). Changing the brand color is a one-line edit.

### Motion

- **Scroll reveal:** add `reveal` to an element (and `style={{ "--i": n }}` to stagger siblings). `RevealObserver` marks it visible on scroll. The hidden state only applies once JS has run, so crawlers and no-JS visitors always see the content.
- **Ambient:** drifting colour blobs, a floating hero image, rising bubbles and the optional animated ice background ("glass" mode, toggled in the header).
- Everything respects `prefers-reduced-motion`.

### Dark mode

Full dark palette under `.dark`. The toggle (admin header, site header, auth screens and **Settings → General → Appearance**) switches themes with a **circular reveal** via the View Transitions API, growing from the clicked button. It falls back to an instant switch when the API is unsupported or the user prefers reduced motion. An inline script applies the saved theme (or the OS preference) before first paint, so there's no flash.

## Languages & SEO

- Every public URL is locale-prefixed and prerendered (`/ru/...`, `/tk/...`), with the matching `<html lang>`.
- All copy lives in `src/i18n/dictionaries/{ru,tk}.ts`; `tk.ts` is typed against `ru.ts`, so a missing key is a compile error. Catalog, news and distributor content is localized in each feature's `mockData.ts`.
- `buildPageMetadata()` in `lib/seo.ts` gives each page its title, description, canonical URL, `hreflang` alternates (`ru`, `tk`, `x-default`), Open Graph and Twitter tags.
- JSON-LD: `Organization` + `WebSite` (site layout), `BreadcrumbList` (inner pages), `ItemList` of `Product` (catalog) and `NewsArticle` (news).
- Set `NEXT_PUBLIC_SITE_URL` to the production domain — it drives canonicals, the sitemap and structured data.
- Admin and auth routes are `noindex` and disallowed in `robots.txt`.

## Admin = content panel for the site

The admin only manages what the public site shows — there is no ordering, pricing, payments or notifications.

| Section | What it edits | Source shared with the site |
| --- | --- | --- |
| **Products** | Catalog flavours: name, category, photo, accent colour, texts in RU / TK, draft or published | `features/catalog` |
| **News** | Articles in RU / TK with cover, date, URL, draft or published | `features/news` |
| **Site content** | Every text on the site, RU and TK side by side, grouped by page | `src/i18n/dictionaries` via `features/content` |
| **Users** | Team accounts with Admin / Editor / Viewer roles | `features/users` |

Drafts never reach the public site: `getFlavors()` and `getNewsArticles()` return published items only.

**While on mock data**, changes made in the admin live in the browser's memory: they show up across the admin (lists, dashboard counts) and reset on reload. The public pages are prerendered from the seed files, so they pick up admin edits once the API functions are backed by a real backend.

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
