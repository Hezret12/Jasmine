# Mizemez Lezzet · JASMÍN

Website and admin for the JASMÍN iced-tea brand by Mizemez Lezzet: a trilingual (RU / TK / EN) public site, a sign-in screen and an admin that works as the site's content panel. Next.js is the backend too: server code talks to PostgreSQL through Drizzle ORM. The database schema and scripts are in place; the screens still read centralized mock data through a thin API layer and move to the database feature by feature.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS v4** with CSS-variable design tokens
- **shadcn/ui** (new-york style, on its required `radix-ui` primitives) · **lucide-react** icons
- **React Hook Form** + **Zod** for forms and validation
- **Sonner** for toasts
- **PostgreSQL** + **Drizzle ORM** (`pg` driver)
- ESLint (`eslint-config-next`)

## Getting started

Requires **Node.js 24** (see `.nvmrc`) and **PostgreSQL** (16 or newer).

```bash
npm install
npm run db:create-local   # once: creates the "jasmine" role + database, writes DATABASE_URL to .env.local
npm run db:setup          # creates the tables and loads demo content + the admin account
npm run dev               # http://localhost:3000
```

`db:create-local` asks for the password of your local `postgres` superuser (psql prompts for it; the script never sees it).

### Database scripts

| Script | What it does |
| --- | --- |
| `npm run db:migrate` | Applies the SQL migrations in `drizzle/` that the database has not run yet. Safe on every deploy |
| `npm run db:generate` | Writes a new migration in `drizzle/` from changes to `src/server/db/schema.ts` |
| `npm run db:baseline` | Marks the migrations as applied on a local database created before migrations existed (once) |
| `npm run db:seed` | Loads the demo content and the `mizemez` admin into an empty database. Local databases only |
| `npm run db:setup` | `db:migrate` + `db:seed` |
| `npm run db:reset` | Drops everything and recreates the tables from the migrations. Local databases only |
| `npm run db:studio` | Opens Drizzle Studio to browse the data |

Schema changes: edit `src/server/db/schema.ts`, run `npm run db:generate`, review the new SQL file in `drizzle/`, commit it, then `npm run db:migrate` (locally and on every deploy). Never edit a migration that has already run in production; add a new one instead.

> A local database created before migrations existed (with the old `db:push`) needs `npm run db:baseline` once, so `db:migrate` does not try to create its tables again.

The seed also creates the admin account **`mizemez`**. It has no password until authentication is added, so nobody can sign in with it yet.

> **Accounts:** `/login` signs in everyone (email, or username for staff). Visitors sign up at `/register` and get the `customer` role; staff accounts (`editor`, `admin`) are created by an admin in **Admin → Users**. Every admin page and Server Action checks the role on the server (`src/server/auth`). There is no email yet, so an admin resets forgotten passwords.

## Routes

| Area    | Route                                                              |
| ------- | ------------------------------------------------------------------ |
| Site    | `/` → `/ru`; `/{ru,tk}`, `/{ru,tk}/catalog`, `/about`, `/about-us`, `/news`, `/news/[slug]`, `/contacts` |
| SEO     | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`             |
| Auth    | `/login`                                                           |
| Admin   | `/admin/dashboard` |
|         | `/admin/products`, `/admin/products/create`, `/admin/products/[slug]/edit` |
|         | `/admin/news`, `/admin/news/create`, `/admin/news/[slug]/edit` |
|         | `/admin/certificates`, `/admin/certificates/create`, `/admin/certificates/[id]/edit` |
|         | `/admin/content?section=home|about-us|seo` |
|         | `/admin/users`, `/admin/users/create`, `/admin/users/[id]/edit` |
|         | `/admin/settings` |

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
│                             #   PhotoHero, wave decor, RevealObserver
├── features/                 # One folder per domain
│   └── users/
│       ├── components/       # Feature UI (list view, form, details, columns)
│       ├── api.ts            # ★ Data access — mock today, REST tomorrow
│       ├── hooks.ts          # useUsers / useUser — what components consume
│       ├── schemas.ts        # Zod form schemas (= future request bodies)
│       ├── constants.ts      # Options, labels, status → badge mapping
│       ├── types.ts
│       └── mockData.ts
│   (auth, dashboard follow the same shape; settings is a read-only view)
│   catalog/ · news/          # Shared by the public site and the admin (Products, News)
│   content/                  # Site-content editor over the i18n dictionaries
│   distributors/ · contact/  # Public site only
├── server/db/                # ★ Drizzle schema (schema.ts) and the server-only client (index.ts)
├── i18n/                     # ★ Locale config + RU / TK dictionaries (all public copy)
├── hooks/                    # Generic hooks (async data, table state, media query, theme…)
├── lib/                      # utils (cn), formatters, constants, mock helpers,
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
- **Fonts:** Montserrat is the single brand typeface (`--font-sans` and `--font-heading`, Bold headings / Regular text) plus `--font-mono` — loaded in `lib/fonts.ts`
- **Brand colours:** Navy `#0D2533`, Teal `#008D97`, Aqua `#41C7C7`, Mist `#F2F6F8` (`--brand-*` in `globals.css`, also `bg-navy`, `text-aqua`, ...)
- **Logo:** `components/shared/logo-paths.ts` holds the original vector paths from the brand PDF; `Logo` / `LogoMark` render them inline (no image request)
- **Brand extras:** `--leaf` (tea-leaf green), `glass`, `animate-drift`, `animate-float` and the `.reveal` scroll animation

Components use semantic utilities only (`bg-primary`, `text-muted-foreground`, `border-border`). Changing the brand color is a one-line edit.

### Motion

- **Scroll reveal:** add `reveal` to an element (and `style={{ "--i": n }}` to stagger siblings). `RevealObserver` marks it visible on scroll. The hidden state only applies once JS has run, so crawlers and no-JS visitors always see the content.
- **Ambient:** a full-width hero with drifting water ribbons, soft colour glows and scroll reveals — all CSS-only and disabled for reduced motion.
- Everything respects `prefers-reduced-motion`.

### Dark mode

Full dark palette under `.dark`. The toggle (admin header, site header, sign-in screen) switches themes with a **circular reveal** via the View Transitions API, growing from the clicked button. It falls back to an instant switch when the API is unsupported or the user prefers reduced motion. An inline script applies the saved theme (or the OS preference) before first paint, so there's no flash.

## Languages & SEO

- Three languages, every public URL locale-prefixed and prerendered (`/ru/...`, `/tk/...`, `/en/...`), with the matching `<html lang>`. The bare domain (`/`) redirects to the visitor's language from `Accept-Language` (`src/proxy.ts`), falling back to Russian.
- All copy lives in `src/i18n/dictionaries/{ru,tk,en}.ts`; `tk.ts` and `en.ts` are typed against `ru.ts`, so a missing key is a compile error. Catalog, news and distributor content is localized in each feature's `mockData.ts`, and the admin forms edit all three languages.
- `buildPageMetadata()` in `lib/seo.ts` gives each page its title, description, canonical URL, `hreflang` alternates (`ru`, `tk`, `en`, `x-default`), Open Graph and Twitter tags.
- JSON-LD: `Organization` (with contact point and PNG logo) + `WebSite` (site layout), `BreadcrumbList` (inner pages), `ItemList` of flavours (catalog) and `NewsArticle` (news). Flavours are not marked up as `Product` because Google requires a price on every Product — switch to `Product` + `offers` once prices are public.
- Icons: `app/icon.svg` (favicon), `app/apple-icon.png` (iOS), `public/icons/icon-{192,512}.png` (manifest) and `public/logo.png` (structured data), all rendered from the same mark.
- Admin and auth routes are `noindex` and disallowed in `robots.txt`.

### Launch checklist

1. **Domain** — set `NEXT_PUBLIC_SITE_URL` to the production origin (defaults to `https://mizemez.com`). It drives canonicals, hreflang, the sitemap and structured data.
2. **Google Search Console** — Add property → *URL prefix* → *HTML tag*. Copy only the `content` value into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, click *Verify*, then *Sitemaps* → submit `sitemap.xml`.
3. **Yandex Webmaster** — Add site → *Meta tag*. Put the code into `NEXT_PUBLIC_YANDEX_VERIFICATION`, redeploy, verify, then *Indexing → Sitemap files* → add `https://<domain>/sitemap.xml`.
4. **Check** — run a page through Google's Rich Results Test and the URL Inspection tool once the site is live.

## Admin = content panel for the site

The admin only manages what the public site shows — there is no ordering, pricing, payments or notifications.

| Section | What it edits | Source shared with the site |
| --- | --- | --- |
| **Products** | Catalog flavours: name, category, photo, accent colour, texts in RU / TK, draft or published | `features/catalog` |
| **News** | Articles in RU / TK with cover, date, URL, draft or published | `features/news` |
| **Site content** | Marketing copy of the home and About pages, plus SEO, in three languages. Interface labels stay in code | `src/i18n/dictionaries` via `features/content` |
| **Users** | Team accounts with Admin / Editor roles | `features/users` |
| **Settings** | Contact details, read-only until the database is connected | `config/site.ts`, dictionaries |

Drafts never reach the public site: `getFlavors()` and `getNewsArticles()` return published items only.

**While on mock data**, changes made in the admin live in the browser's memory: they show up across the admin (lists, dashboard counts) and reset on reload. The public pages are prerendered from the seed files, so they pick up admin edits once the API functions are backed by a real backend.

## Data flow & backend integration

```
Page (app/…/page.tsx)  →  Feature view (features/x/components)
                       →  Feature hook (features/x/hooks.ts)
                       →  Feature API (features/x/api.ts)  →  mockData.ts   ← today
                                                           →  PostgreSQL    ← next (src/server/db)
```

- `api.ts` functions already have their final signatures (`list(params)`, `get(id)`, `create(values)`, `update(id, values)`, `remove(id)`) and return promises with simulated latency, so loading, empty and error states are real.
- Create, edit and delete operate on an **in-memory copy** of the mock data. Changes show up while navigating and reset on reload.
- To move a feature to the database, replace the body of its API functions with Drizzle queries through `db` from `src/server/db` (server only). Hooks, views and pages don't change.
- `hooks/use-async-data.ts` is a minimal fetching hook. Swapping it for TanStack Query later only touches `features/*/hooks.ts`.
- `config/navigation.ts` items carry `permission` keys. `filterNavigation(groups, can)` is where role-based access plugs in.

## UX conventions

- **Tables:** search (debounced), filters, sortable columns, pagination with page size, row actions menu. Below `md`, rows render as cards instead of overflowing horizontally.
- **States:** skeletons while loading, dimmed stale data while refetching, empty states (with and without filters), error states with retry, and not-found states for detail pages.
- **Destructive actions** always go through `ConfirmDialog`. Successful actions show a Sonner toast.
- **Forms:** validation on blur and submit, inline messages, a sticky action bar, and disabled Save until something changes (edit mode).
