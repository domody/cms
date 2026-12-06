# Migration plan: Blade + Livewire → Inertia + React + shadcn/ui

Status: **decisions settled, nothing implemented.** Waiting for the "go" on step 1. Where section 10 or the sections below disagree with section 0, section 0 wins.

## 0. Settled decisions (override anything below)

**Stack**
- TypeScript, no SSR, Laravel Wayfinder for typed routes, Sonner for toasts, `@dnd-kit` for reordering (with keyboard support).
- Icons: keep Hugeicons only. Every needed icon already exists; no lucide fallback.
- Test runner: stay on PHPUnit.

**UI**
- shadcn **Select** (not native). shadcn **Sidebar** components/provider, fed by the existing `MenuComposer` + ACL-filtered links (permissions stay server-side).
- Theme: use the tokens from shadcn preset `bIkfFpI` exactly, dark tokens included (not removed). The old brand palette, filled input tint and radius are **replaced**, not preserved; the visual differences are not regressions. Section 4 (token preservation) is superseded. The user will retune tokens after the port.

**Behaviour**
- Page editor keeps explicit Save. Business-rule 422s (own account, last owner) show as toasts. Unsaved-changes guard covers browser unload and in-app Inertia navigation. Admin site detail stays one page.
- The 4 pinned bugs are fixed after the port, in separate changes that flip their tests.

**Shared Inertia props (every page):** `auth.user`, `currentSite`, `nav` (MenuComposer output), `toasts` (flash from `toast()`), one-time `shown_password` / `new_token`. The frontend makes no permission decisions.

**Editor endpoints:** new controllers in `Site\`, existing conventions (inline logic, `$request->validate`, RESTful), each with a `config/acl.php` entry. Livewire classes stay until their screen is replaced.

**Database for tests:** local MySQL in Docker (`cms_backend`, port 3307). It is a local dev DB, not Laravel Cloud. `phpunit.xml` currently runs SQLite in memory; SQLite stays the fast default and a MySQL run is a gate before cutover. `CLAUDE.md` still says PostgreSQL; propose a diff. The `jon-segui` site lives in this DB and must not be written to by tests. `RefreshDatabase` would drop all tables, so see the open item below.

**Process**
- One step at a time. After each: files changed, tests run, a "what to click" checklist, then a hard stop. The user reviews and commits (one commit per step) and merges the branch at the end. No non-read-only git commands, ever.
- Smoke pass in Chrome per step (console errors, network, layout); user does the final visual sign-off.
- `CLAUDE.md` / `AGENTS.md` updates are proposed as diffs, never committed.

**Progress (update after each step; the plan's own step numbers in section 8 are one lower than these)**
- Done: 1 foundation, 2 account password, 3 login, 4 admin sites index/create, 5 admin users, 6 admin site detail, 7 both dashboards, 8 pages index + detail, 9 history, 10 site members, 11 media library, 12 editors (collections index/show/form, page editor, media picker JSON, `@dnd-kit` lists). The Livewire classes, views and Livewire-coupled tests are deleted; their tests live in `EditorEndpointsTest` and `SiteScopingTest`.
- Next: 13 cleanup (Livewire package, `layouts/*`, remaining Blade components, `public/js/*`, `app.js`/`toasts.js`/`hairline.js`, legacy CSS classes, `EnsureUserIsActive` X-Livewire branch, Blade icons package, Instrument Sans font, `CLAUDE.md`/`AGENTS.md` and the pinned-bug fixes).
- Browser notes: shadcn CLI needs a temporary `node_modules\npm` junction on this machine; `Get-Content -Raw`/`Set-Content` mangles UTF-8 (use the Edit tool for files with non-ASCII).

**shadcn setup (researched against current docs, not yet run)**
- `init` has `-t/--template` with values `next, vite, start, react-router, laravel, astro` (there is no inertia template) and `-p/--preset`. The docs' Laravel command is `npx shadcn@latest init --preset <CODE> --template laravel`, run from the app root. Answer Yes to overwrite prompts.
- `npx shadcn@latest preset decode bIkfFpI --json` inspects the preset first. `shadcn apply <preset> --only theme|font` re-applies a theme later without reinstalling components. `add` has `--dry-run`; `init` does not.
- Not documented, so verify in step 1: what `init --preset` overwrites (CSS, `components.json`, `lib/utils`), the `@` alias for `resources/js` (docs only show the Vite `./src` form), and compatibility with Laravel's Vite config. A 7-character preset code is not shown in the docs; if decode fails, stop and ask.
- Sidebar and Select need Radix primitives, so step 1 also needs `shadcn add` for those.

---

Contents: 1 Findings that shape the plan · 2 Setup plan · 3 Livewire and Inertia side by side · 4 Design tokens · 5 UI inventory · 6 shadcn components · 7 Component mapping · 8 Page-by-page order · 9 Livewire behaviors that don't map cleanly · 10 Risks and open questions · 11 Per-step verification · 12 Sources

---

## 1. Findings that shape the plan

1. **Editing has no HTTP route today.** Saving a page, saving a collection entry, re-ordering blocks and entries, deleting an entry and the media picker are all Livewire actions (`PageEditor`, `CollectionEntryEditor`, `CollectionEntryList`, `MediaPicker`). Everything else is plain controllers plus Blade forms. So the editors are the only real *rewrite*: they need new controller methods, routes **and ACL entries** (an unlisted action is a 404 for everyone, see `config/acl.php`). Everything else is a *view swap* that keeps its controller and routes.
2. **Livewire is used narrowly.** 4 components, 3 host views (`pages/edit`, `collections/form`, `collections/show`). There is no `wire:poll`, no `wire:lazy`, no `wire:model.live` outside the media picker, and no component-to-component events other than `editor-dirty`/`editor-saved`/`toast`. Alpine comes bundled with Livewire (no separate Alpine install).
3. **The tokens are already shadcn-shaped.** `resources/css/app.css` defines `--background`, `--foreground`, `--card`, `--muted`, `--primary`, `--border`, `--ring`, `--input` in OKLCH, exposed through `@theme inline`. The `.dark` block is placeholder (`oklch(0 0 0)` everywhere) and unused. Collisions are listed in section 4.
4. **Stack versions installed:** Laravel 13.33, PHP 8.4, Tailwind 4.3.3 (`@tailwindcss/vite`), Vite 8.3.1, `laravel-vite-plugin` 3.2.0, Livewire 4.4.7. No React/TypeScript yet. Sanctum token API under `/api` is separate and untouched.
5. **Test baseline** (Phase 1): 188 tests, all green. The ACL/tenancy rules (`EnforceAcl`, `SetCurrentSite`, `SiteScope`) live in middleware and are frontend-agnostic. That is the main safety net.
6. **Two latent bugs** found by the tests are unrelated to the frontend but will surface during the port. See section 10, "Bugs found".

---

## 2. Setup plan

### 2.1 Server side (Inertia)

| Step | Command / change | Source |
|---|---|---|
| 1 | `composer require inertiajs/inertia-laravel` (v3 line; needs PHP 8.2+, Laravel 11+) | [server-side setup], [upgrade guide] |
| 2 | Create `resources/views/app.blade.php`: `@fonts` (keep the Bunny font directive), `@vite(['resources/css/app.css','resources/js/app.tsx'])`, `<x-inertia::head />`, `<x-inertia::app />` | [server-side setup] |
| 3 | `php artisan inertia:middleware`, then register it in `bootstrap/app.php` with `$middleware->web(append: [HandleInertiaRequests::class])` | [server-side setup] |
| 4 | Fill `HandleInertiaRequests::share()` with what `MenuComposer` and the layout inject today: `auth.user` (id, name, email, access level), `currentSite`, `userSites`, `sidebarMenu` (reuse the filtering logic in `MenuComposer`, moved to a public model/controller method per the "no service classes" rule), `toasts` (`session('toasts')`), and one-time values `shown_password` / `new_token` | [shared data], [flash data] |
| 5 | Exception handling: ACL and site-scope failures are HTML 404/403/422 pages. An Inertia visit that gets a non-Inertia response shows a modal. Render errors through an Inertia `Error` page for requests that carry `X-Inertia` | Inertia error-handling docs (not fetched, verify at step 0) |

Backend rules that stay as they are: inline `$request->validate()`, logic in controllers, `processPost`, no Form Requests, no services. Inertia needs none of that changed. A validation failure redirects back with the error bag exactly as today, and `useForm` reads it.

### 2.2 Client side

| Step | Command / change | Source |
|---|---|---|
| 1 | `npm install react react-dom @inertiajs/react @inertiajs/vite` and `npm install -D @vitejs/plugin-react` | [client-side setup] |
| 2 | `vite.config.js`: add `inertia()` and `react()` to the existing plugin list (keep `laravel()` with its `fonts` option and `tailwindcss()`). Add input `resources/js/app.tsx` next to the existing `app.js` | [client-side setup] |
| 3 | `resources/js/app.tsx`: `createInertiaApp()`. Inertia 3's Vite plugin resolves `./pages` itself | [client-side setup] |
| 4 | `@` path alias → `resources/js` in `vite.config.js` (and `tsconfig.json`) | [shadcn Laravel], [shadcn Vite] |
| 5 | `npx shadcn@latest init` (writes `components.json`, `components/ui/*`, `lib/utils.ts`; adds `clsx`, `tailwind-merge`, `class-variance-authority`, Radix packages per component) | [shadcn Laravel] |

**Flags / conflicts with the current setup**
- **Vite 8 support.** The Inertia Vite plugin documents Vite 7 and 8. `@vitejs/plugin-react` compatibility with Vite 8 is **not verified**. Check at step 0, and tell me if it forces a Vite downgrade (that would be a decision for you).
- **Axios is gone in Inertia 3** (built-in XHR). Nothing in the app uses axios today, so no impact.
- **`shadcn init` rewrites `app.css`.** It will add its own `:root`, `@theme inline` and `@custom-variant dark`. Run it on a branch and **hand-merge** into the existing `app.css` using section 4. Never accept the overwrite blindly.
- **shadcn "style" choice.** The current docs examples show the `base-nova` style, which differs visually from the old "new-york". Pick one style at init and then edit class strings to match today's look (section 4.3). This is the main visual-fidelity task.
- **Node.** Inertia SSR (if used) needs Node 22+. Laravel Cloud's build image Node version should be checked.
- **`composer run dev`** starts `queue:listen`, which this project doesn't use. Unrelated; left alone.

### 2.3 TypeScript: recommend **yes**
- It is the default of the official React starter kit and of shadcn's generated files, so staying on it avoids converting every generated file.
- Page props are the contract between PHP and React. Without types, a misspelt prop is a blank screen at runtime; with them it is a build error. For an owner who can't review PHP diffs closely, that compile-time check is worth the small cost. AI writes the types.
- Cost: a `tsconfig.json`, a `types/` folder, and `tsc --noEmit` in the verify steps. Prop types are hand-written (no generator) unless you approve one (see open question on routes/types).

### 2.4 SSR: recommend **no**
The CMS is entirely behind login, so SEO and first-paint-for-crawlers don't apply. SSR adds a Node process, a second build (`vite build --ssr`), a Cloud toggle, and a silent fallback-to-client failure mode that is easy to miss. If you later want it: Laravel Cloud has a "Use Inertia SSR" toggle on the App cluster and expects `npm run build:ssr`; Inertia needs Node 22+, an SSR build and `php artisan inertia:start-ssr` ([Inertia SSR], [Cloud compute]). I did not find any pricing statement on those pages. Ask Cloud support if cost matters.

### 2.5 Things deliberately NOT added
No Next.js, no API layer, no Wayfinder/Ziggy, no react-hook-form, no state library, no Fortify/starter-kit auth (the existing `LoginController`, `AccountController` and tests stay). Route URLs and drag-and-drop are open questions (section 10).

---

## 3. How Livewire and Inertia coexist during the migration

- **Two entry points, one stylesheet.** Blade pages keep `layouts/base.blade.php` (loads `app.css`, `app.js`, `@livewireScripts`). Inertia pages use `app.blade.php` (loads `app.css` and `app.tsx`, **no** Livewire, so no Alpine). A controller switches a screen over by returning `Inertia::render('Admin/Users/Index', [...])` instead of `view(...)`. Routes, middleware and ACL entries stay.
- **Cross-boundary navigation = full page load.** An Inertia `<Link>` to a still-Blade page will show the Inertia error modal. Until the last Blade page is gone, the React sidebar must render plain `<a href>` for destinations that are not yet migrated (a `migrated` flag per menu item in the shared `sidebarMenu` prop, or a hard-coded list that shrinks each step).
- **Layout duplicated on purpose.** Build the React `AppLayout` (sidebar, site switcher, user menu, breadcrumbs, header actions, toasts) in step 0 to be pixel-equal to `layouts/admin.blade.php`. Both exist until the end.
- **CSS cohabitation.** The Blade component classes (`.btn`, `.input`, `.badge`, `.data-table`, `.nav-link`, `.sidebar-link`, `.checkbox`) stay in `app.css` until the last Blade page is removed. shadcn adds new classes and tokens beside them. Don't rename legacy tokens (section 4.2).
- **Auth/ACL/tenancy are untouched.** `EnsureUserIsActive` has an `X-Livewire` branch returning 401. Inertia requests don't send that header, so a disabled user gets the normal redirect to `/login`. An Inertia visit follows a 302 fine. Keep the Livewire branch until Livewire is removed.
- **Livewire's `wire:navigate`/SPA features are not used** (no matches in the views), so no conflict there.
- **End state:** delete `app/Livewire`, `resources/views/livewire`, all `components/*.blade.php`, `layouts/*`, `public/js/*.js`, `resources/js/{app.js,toasts.js,hairline.js}` (hairline becomes a React component), `afatmustafa/blade-hugeicons`, `livewire/livewire`, the legacy classes in `app.css`, and the `@source` lines for Blade views/pagination.

---

## 4. Design token preservation

Rule: **do not redesign.** Keep every current value; make shadcn read them.

### 4.1 Values today (`resources/css/app.css`)
Font `Instrument Sans` (400/500/600 via Bunny through `laravel-vite-plugin`'s `fonts`, injected with `@fonts`), fallback stack in `--font-sans`. Light only.
`--background`/`--card` white · `--muted` `oklch(0.9821 0 0)` · `--input` `oklch(0.9702 0.0015 286.38)` (a **filled tint**, not a border) · `--foreground` `oklch(0.2055 0.0039 286.05)` · `--secondary-foreground` `oklch(0.5527 0.0184 285.78)` (grey **text**) · `--muted-foreground` `oklch(0.7054 0.0203 292.44)` · `--primary`/`--secondary` black · `--primary-foreground` black (buttons hard-code `text-white`) · `--danger` `oklch(0.6488 0.2297 22.52)` · `--success` `oklch(0.7195 0.1776 153.01)` · `--warning` `oklch(0.6877 0.1941 45.43)` · `--info` `oklch(0.5529 0.2427 266.49)` · `--border` and `--ring` `oklch(0.714 0.0261 293.38 / 25%)`. Radii are Tailwind defaults (`rounded-lg` 0.5rem on controls, `rounded-xl` on cards, `rounded-full` badges). Badge/callout tones use raw Tailwind palette classes (`bg-green-100 text-green-800`, `bg-amber-50`…), not tokens.

### 4.2 Mapping and collisions

| shadcn variable | Set to | Note |
|---|---|---|
| `--background`, `--foreground`, `--card`, `--muted`, `--border`, `--ring` | unchanged | already same names/meaning |
| `--card-foreground`, `--popover-foreground` | `var(--foreground)` | new |
| `--popover` | `var(--background)` | new |
| `--accent` | `var(--muted)` | new; matches the current `hover:bg-muted` hover surface |
| `--accent-foreground` | `var(--foreground)` | new |
| `--destructive` | `var(--danger)` | alias, keep `danger` for existing classes |
| `--primary` | unchanged (black) | |
| `--primary-foreground` | **change to white** | **Collision.** Today black but only used by the user-avatar initials (`text-primary-foreground`). shadcn Button needs white on black. Fix: avatar initials to `text-foreground` (one Blade edit at step 0) |
| `--secondary` / `--secondary-foreground` | **do not map to shadcn meaning** | **Collision.** Today `--secondary-foreground` is the grey description text used all over (`text-secondary-foreground`). shadcn's `secondary` variant expects light bg + dark text. Decision: keep today's meaning; in the generated Button/Badge, rewrite the `secondary` variant to use `bg-muted text-foreground`. Never use shadcn "secondary" semantics in new code |
| `--input` | **keep as the filled tint** | **Collision.** shadcn uses `--input` as a *border* colour. Keep our value and rewrite the generated Input/Textarea/Select classes to today's recipe: `bg-input border-transparent hover:border-border focus:bg-background focus:ring-3 focus:ring-ring/60 rounded-lg px-3 py-2 text-sm`. Do not `border-input` anywhere |
| `--radius` | `0.5rem` | makes shadcn `rounded-lg` = today's controls |
| `--success/--warning/--info` (+ `-foreground`) | unchanged | already registered in `@theme inline`. This is the documented "add a new token" pattern ([shadcn theming]) |
| `--chart-*` | **not added** | no charts in the app |
| `--sidebar-*` | **not added** unless we adopt the shadcn Sidebar (we don't, see section 6) | |
| `.dark` | **delete placeholder block** at the end; add `@custom-variant dark` only when dark mode is wanted | shadcn init will generate a dark block with real values, which would silently create a dark mode you didn't ask for. Remove it |

### 4.3 Making shadcn components match today's look
After each `shadcn add`, edit the generated file's class strings to the existing recipes (kept in this table so it is reviewable):

- **Button** variants map from `x-button`: `primary`→default (`h-8 px-2.5 rounded-lg bg-primary text-white hover:bg-primary/75`), `outline`, `subtle` (transparent, grey text), `danger`→destructive, `danger-outline`, `ghost`, `danger-ghost`, plus `icon` size (`size-8`). Everything is `text-sm font-medium`, `h-8`, active `translate-y-px`.
- **Badge:** `rounded-full px-2 py-0.5 text-xs font-medium`; tones success/danger/warning/info use the Tailwind palette classes shown in `badge.blade.php`.
- **Card:** `rounded-xl bg-background ring-1 ring-border`, header `px-5 pt-4`, body `p-5`, `flush` variant, `danger` ring tone (note shadcn Card uses a border/shadow; override).
- **Table:** `.data-table` rules (header `text-xs text-secondary-foreground`, cell `px-4 py-3`, outer columns `ps-5/pe-5`, hairline between rows, wrapper `rounded-xl ring-1 ring-border overflow-x-auto`).
- **Dialog:** overlay `bg-black/40`, panel `rounded-xl ring-1 ring-border shadow-xl`, sizes `max-w-md` / `max-w-3xl`, header with title and close icon button.

A side-by-side visual check (old Blade page vs new React page, same data) is the acceptance test per screen, since there is no visual-regression tooling in the repo.

---

## 5. UI inventory (current)

### 5.1 Layouts
| File | Role | Replaced by |
|---|---|---|
| `layouts/base.blade.php` | `<html>`, `@fonts`, `@vite`, `<x-toasts/>`, `@livewireScripts`, `@stack('scripts')` | `app.blade.php` root view |
| `layouts/admin.blade.php` | shell: sidebar + sticky header (breadcrumbs, `headerActions`/`pageActions`) + title/description + `<main max-w-7xl>` | `AppLayout.tsx` |
| `layouts/auth.blade.php` | bare wrapper for login | `AuthLayout.tsx` |

Shared view data comes from `MenuComposer` (current site, sites the user can access, role-filtered menu).

### 5.2 Pages (all `@extends layouts.admin` unless noted)
| URL | Controller@action | View | Livewire/JS |
|---|---|---|---|
| `GET /login` (auth layout) | Auth\LoginController@create/store | `auth/login` | none |
| `GET /account` | AccountController@edit/update | `account/password` | none |
| `/admin/dashboard` | Admin\DashboardController@index | `admin/dashboard` | `public/js/admin.dashboard.js` (row links) |
| `/admin/sites` (+`/create`) | Admin\SiteController | `admin/sites/{index,create}` | row-link JS |
| `/admin/sites/{site}` | Admin\SiteController@show + SiteMember/SiteToken controllers | `admin/sites/show` (update form, members add/remove, tokens issue/revoke, delete with typed slug, one-time token) | confirm JS |
| `/admin/users` (+`/create`, `/{user}`) | Admin\UserController | `admin/users/{index,create,show}` | row-link + `data-confirm` forms (reset password, disable/enable, delete) |
| `/{site}/dashboard` | Site\DashboardController@index | `dashboard` | row-link JS |
| `/{site}/pages`, `/pages/{slug}` | Site\PageController@index/show | `pages/{index,show}` + `block-preview` | row-link JS |
| `/{site}/pages/{slug}/edit` | Site\PageController@edit | `pages/edit` → **`<livewire:page-editor>`** | unsaved guard, field outline JS |
| `/{site}/collections` | Site\CollectionController@index | `collections/index` | none |
| `/{site}/collections/{key}` | @show | `collections/show` → **`<livewire:collection-entry-list>`** | `wire:sort`, `wire:confirm` |
| `/{site}/collections/{key}/entries/create|{id}/edit` | @create/@edit | `collections/form` → **`<livewire:collection-entry-editor>`** | unsaved guard, field outline (`collections.form.js`) |
| `/{site}/media` | Site\MediaController (+ MediaFolderController) | `media/index` + 8 media components | `media.index.js`: live search by fetch+DOM swap, bulk-select bar, `confirm()` |
| `/{site}/history` | Site\HistoryController@index | `history/index` | Alpine expand/collapse of change text |
| `/{site}/users` (+`/create`, `/{user}`) | Site\UserController | `users/{index,create,show}` | row-link + confirm |

### 5.3 Reusable Blade/Livewire components (where used)
`button` (every page), `icon-button` (dialogs, editors, history, tables), `badge` (tables, editors, status via `PageStatus::badge()`), `card` (every page), `table` (7 index screens), `field` (all forms, 8+ uses on sites/show), `field-list` + `block-field` + `repeater` + `repeater-actions` (editors only), `empty-state` (17 uses incl. Hairline figures), `callout` (users show, pages show, one-time-secret), `one-time-secret` (admin sites/users show, site users show), `stat-tile` (2 dashboards), `link-tile` (dashboard, collections index), `usage-meter` (2 dashboards, media header), `activity-summary` (dashboards, history), `modal` + `dialog` (media modals; picker), `toasts` (every page), `sidebar`, `site-switcher`, `user-menu`, `user-menu-identity`, `media-*` (item, details-bar, folder-tree, upload/create/rename/delete modals), `block-preview` (page show).

### 5.4 Duplicated patterns to collapse
- **Page index tables with clickable rows** (`tr[data-href]` + 6 near-identical 9-line JS files: `admin.sites.index.js`, `admin.users.index.js`, `users.index.js`, `pages.index.js`, `dashboard.js`, `admin.dashboard.js`) → one `<DataTable>` / `<LinkRow>`; the JS files disappear.
- **Create/edit forms** (`field` + `card` + submit/cancel row): `admin/sites/create`, `admin/users/create`, `users/create`, `account/password` → one `<FormCard>` using `useForm`.
- **Show pages with "danger" cards and typed/confirmed destructive actions** (admin sites show, admin users show, site users show) → one `<ConfirmAction>` (AlertDialog) replacing `data-confirm` and `confirm()`.
- **`one-time-secret`** x3 → one component.
- **Modals for media folders** (create/rename/delete) → one `<FolderDialog mode>`.
- **Toast sources:** session flash (`toast()` helper) and Livewire event. One path after the port.

---

## 6. shadcn components needed

Only components with a concrete use in this codebase.

### (a) Clearly needed
| Component | Concrete use |
|---|---|
| Button | every page; 8 variants (section 4.3) |
| Badge | status pills, counts, tones |
| Card | the one surface used everywhere |
| Input | all text fields |
| Textarea | `textarea`/`richtext` block fields |
| Label | field labels (the Blade `field` wraps controls in `<label>`) |
| Checkbox | `.checkbox` in media select, subfolders filter, boolean block fields |
| Table | 7 index screens + history |
| Dialog | media upload/folder dialogs, media picker |
| AlertDialog | replaces `data-confirm`/`confirm()`/`wire:confirm` (admin users x3, admin sites x2, site users x2, media bulk delete + delete, entry delete) |
| DropdownMenu | user menu, media folder "⋮" actions (replaces `<details>`) |
| Popover | site switcher panel (or DropdownMenu, same primitive family; decide at build) |
| Alert | `callout` (info / warning / danger) |
| Pagination | `$media->links()` and history pagination |
| Collapsible | repeater rows, history expand, sidebar group, media folder tree (`<details>`) |
| Progress | `usage-meter` (needs the red ≥90% state, so edit the class) |
| Breadcrumb | header breadcrumb in `layouts/admin` |

### (b) Ambiguous: need your decision (section 10)
| Component | Why unclear |
|---|---|
| **Select** | Every `<select>` today is **native** (`class="input"`), submits like a normal form control, and is used in dozens of places. Radix `Select` is a different widget (custom popup, no native submit, needs controlled state). Recommendation: keep native `<select>` styled with the Input recipe, install nothing |
| **Sonner** (toast) | Current toasts have positions, sticky errors, hover-pause, max 5 per corner, titles. Sonner is simpler. Alternative: port `toasts.js` to a small React component with the same behaviour |
| **Field** (shadcn) | Our `x-field` = label + control + hint + error. We could write one small `<Field>` ourselves instead of adding a component |
| **Sidebar** (shadcn) | Large (many sub-components, own CSS vars). Our sidebar is simple. Recommendation: build with plain Tailwind + DropdownMenu |
| **drag-and-drop lib** (not shadcn; e.g. `@dnd-kit`) | `wire:sort` replacement, section 9 |
| **icon set** | Today `afatmustafa/blade-hugeicons`. shadcn defaults to lucide. Using the Hugeicons React package keeps the same icons; the exact npm names/free-vs-pro coverage still need checking (not verified) |

Explicitly **not** installing: Tooltip (icon buttons use `title`), Avatar (initials span), Tabs, Switch, Sheet, Skeleton, Form/react-hook-form, Chart, Command, Calendar, Sidebar.

---

## 7. Component mapping

| Today | React | Notes |
|---|---|---|
| `x-button`, `icon-button` | `Button` (+ `size="icon"`) | one component, `href` → `<Link>` or `<a>`; `icon-button` adds `aria-label`/`title` |
| `x-badge`, `PageStatus::badge()` HTML | `Badge` + `tone` | status badge becomes data (`{status,label,tone}`) instead of HTML from PHP |
| `x-card` | `Card`, `CardHeader`, `CardContent`, `CardFooter` + `flush`, `tone` | |
| `x-table` + `.data-table` + `tr[data-href]` JS | `Table` + `LinkRow` | one component replaces 6 JS files |
| `x-field` | `Field` (own small component) wrapping `Label` + control + hint + error from `useForm().errors` | |
| `field-list`, `block-field`, `repeater`, `repeater-actions` | `FieldList`, `BlockField`, `Repeater` | the schema-driven editor; **consolidated** into one `content-fields/` folder, one switch on field type |
| `livewire:media-picker` | `MediaPicker` (Dialog + library grid + upload) | |
| `x-empty-state` | `EmptyState` + `Hairline` wrapper | `Hairline` = `useEffect` mount/destroy of `@lucasmarkes/hairline`, replaces `hairline.js` |
| `x-callout`, `x-one-time-secret` | `Alert`, `OneTimeSecret` (Alert + copy button) | |
| `x-stat-tile`, `x-link-tile`, `x-usage-meter` | `StatTile`, `LinkTile`, `UsageMeter` (+ Progress) | |
| `x-activity-summary` | `ActivitySummary` | |
| `x-modal`/`x-dialog` | `Dialog` | open state from props after validation error (`errors` present) |
| `x-toasts` + `toasts.js` + `toast()` helper | `Toaster` fed by shared `toasts` prop | |
| `x-sidebar`, `x-site-switcher`, `x-user-menu(-identity)` | `AppSidebar`, `SiteSwitcher` (Popover), `UserMenu` (DropdownMenu) | 3 vanilla JS files disappear |
| `x-media-*` (8 files) | `MediaItem`, `MediaDetails`, `FolderTree`, `UploadDialog`, `FolderDialog` (create/rename/delete) | |
| `x-block-preview` | `BlockPreview` | |
| `layouts/admin`, `layouts/auth` | `AppLayout`, `AuthLayout` | persistent layouts so the sidebar doesn't remount (Inertia 3 layouts are arrays, see [upgrade guide]) |
| `public/js/*.js` (15 files) | removed | behaviours move into components (rows, confirm, unsaved guard, outline scroll-spy, live search) |

---

## 8. Page-by-page migration order

Smallest/lowest risk first. Every step: swap `view()` for `Inertia::render()` in the same controller; do not change routes, validation, redirects or ACL. Run the listed tests; "gap" is what the tests do not prove. Test files are in `tests/Feature/Characterization/` unless noted.

**Step 0: Foundation** (no user-visible change)
Setup (section 2), `app.blade.php`, `HandleInertiaRequests` shared props, `AppLayout`/`AuthLayout`, `Toaster`, `Button/Card/Field/Input/Badge/Alert`, token merge. One tiny proof page behind a temporary route is fine, removed after.
Gap: the shared `sidebarMenu` must equal `MenuComposer` output per role. Tests: `SiteScopingTest::test_the_sidebar_only_offers_what_the_members_role_reaches` checks the Blade menu; copy its assertions to a shared-props assertion once step 1 exists.

**Step 1: Account password** (`account/password`)
Replicates: 3 fields, POST, `Password updated.` toast, validation errors (`current_password`, `password` confirmed, min 8). Inertia: `useForm`, `post(route)`, errors from bag, success toast from flash.
Tests: `AuthAndAccountTest` (success + all validation cases), `SiteScopingTest::…changes_their_own_password_only_with_the_current_one`.
Manual: wrong current password shows error under the field and the form keeps its values; success shows toast and clears fields (Livewire-free: must call `reset()`, since today a redirect re-renders empty).

**Step 2: Login** (`auth/login`, AuthLayout)
`useForm` with `email`, `password`, `remember`; same-error message for bad credentials; throttle 429; `intended` redirect. Inertia: a 302 after POST to `/` is followed (no `Inertia::location` needed).
Tests: `AuthAndAccountTest` (login, intended, validation, disabled, remember cookie, throttle, logout).
Gap: 429 page rendering (Inertia error page, step 0 item 5). Logout is a `<form POST>` in the user menu → `router.post('/logout')`.
Risk: breaking login locks everyone out. Keep the Blade view in git history for a fast revert; test in a private window.

**Step 3: Admin sites index + create**
Table with `LinkRow`, `EmptyState`; create form (name, slug auto-derived server-side, revalidate url/secret).
Tests: `AdminAreaTest` (site create/validation/reserved slugs/derived slug), `SiteScopingTest::…admin_creates_a_site…`, `…admin_sees_every_site_and_user…`.
Gap: Blade assertions `assertSee` on the index; these tests need `assertInertia` rewrites (list in 11).

**Step 4: Admin users index + create + show**
Forms: create (optional site + role, optional password → generated password shown once via flash `shown_password`), update (name/email/access level), reset password, disable/enable, delete with `AlertDialog`.
Tests: `AdminAreaTest` (all user tests), `SiteScopingTest::…access_level_cannot_be_mass_assigned…`, `…disabled_user…`, `…cannot_disable_or_delete_themselves`.
Gap: the 422 `abort()` cases are HTML/JSON error responses, not validation errors; a React form must show them (Inertia 3 `httpException` event, or an error page). Decide how 422-with-message is displayed (open question).

**Step 5: Admin site detail** (`admin/sites/show`: biggest admin page)
Six forms on one page: update, members add/remove, token issue (shows `new_token` once) / revoke, delete (typed slug). Use `<Form>` per section; `AlertDialog` for destructive.
Tests: `AdminAreaTest` (update, slug ignored quirk, members, tokens, delete), `SiteScopingTest::…deleting_a_site_needs_its_slug…`, `…token_abilities…`, `…site_tokens_do_not_depend…`.
Gap: nothing proves the token is shown *once* in the UI (only that it is flashed). Manual check.

**Step 6: Admin dashboard**
Stat tiles, usage, activity. Pure display.
Tests: `AdminAreaTest::…dashboard…`, `SiteScopingTest::…reaches_the_admin_area`. Gap: numbers are not asserted (status only). Manual compare with Blade.

**Step 7: Site dashboard** (role-dependent members/activity, collections tiles)
Tests: `SiteContentPagesTest::…dashboard…`, `SiteScopingTest::…dashboard_shows_activity_and_members_only_to_those_who_manage…`. Gap: as step 6.

**Step 8: Pages index + page detail (read-only)**
Page detail shows blocks, the exact API JSON, and `BlockPreview`.
Tests: `SiteContentPagesTest` (scoping, 404s, drafts/dropped blocks), `ApiTest` (JSON shape unchanged).
Gap: `BlockPreview` rendering of each field type is untested; manual check with a page that has every field type.

**Step 9: History** (filters via query string, pagination)
Filters: `router.get` with `preserveState`, `replace`. Pagination via paginator props.
Tests: `SiteContentPagesTest` (filters, invalid filter → redirect + errors, 30/page).
Gap: invalid-filter redirect-back behaviour with Inertia (errors on a GET). Verify manually.

**Step 10: Site members** (`users/index|create|show`)
Same pattern as step 4 with the site-role rules (owner/admin/editor; last-owner guard; role form owners only; "shared account" read-only note).
Tests: `SiteMembersTest` (16 tests), `SiteScopingTest::…manages_only_the_members…`, `…adds_new_and_existing_users…`, `…keeps_its_last_owner…`, `…admins_cannot_hand_out_ownership…`.
Gap: UI hiding (`canEditAccount`, `canChangeRole`, `canRemove`) comes from view props, not tested. Compare per role manually (owner/admin/editor).

**Step 11: Media library** (highest-risk non-Livewire screen)
Folder tree, folder dialogs, search (live), include-subfolders, bulk select/move/delete bar, upload dialog, details panel (alt/folder update, replace file via auto-submit input, delete with force), usage list, pagination, usage meter.
Inertia mapping: filters via `router.get(..., {preserveState, preserveScroll, replace})`; live search debounced 300 ms (replaces `media.index.js` fetch+swap); selection kept in React state; file uploads via `useForm` (multipart automatic); bulk forms via `router.post` with `ids`.
Tests: `SiteMediaTest` (20 tests), `SiteScopingTest` media tests (6).
Gaps: `?media=` details panel and bulk-bar UX are not tested; drag-and-drop upload "Drag & Drop" label is cosmetic today (just a file input). Manual: upload, duplicate refused message, replace, bulk move/delete with in-use image, search then clear, nested folders 5 deep, deep-link to `?folder=&media=`.

**Step 12: Editors** (the Livewire rewrite; do as one unit because they share the picker and field components)
Order inside the step: (a) `FieldList/BlockField/Repeater`, (b) `MediaPicker`, (c) collections index + entry list, (d) entry editor, (e) page editor.

New endpoints (each needs a route **and an ACL entry**, siteContent unless noted; delete stays siteManage):
- `POST /{site}/pages/{page}`: save (title, status, blocks[] in current order with `id`, `is_visible`, `content`). Port `PageEditor::save` (validation per block definition, transaction, `published_at` rule, reorder logging, revalidation ping, `schema_version`). Order and visibility become part of the one save request (today they are only state until Save).
- `POST /{site}/collections/{collection}/entries` and `POST …/entries/{entry}`: port `CollectionEntryEditor::save` (slug uniqueness/generation, position, revalidation).
- `POST /{site}/collections/{collection}/reorder` (ids in order) and `DELETE …/entries/{entry}` (siteManage): port `sortEntry` / `delete`. Reorder persists immediately today.
- Media picker: `GET` JSON-ish listing (`q`, `folder`, `limit`) and reuse `MediaController@store` for upload with a JSON/Inertia response that returns the created or duplicate media (today `store` redirects; the picker needs the new id). Shared logic must go in public model methods, not services.
Reusable logic currently in the Livewire classes must move into controller methods / model methods (project rules). While both exist, duplicate rather than abstract; the Livewire copy is deleted at the end of this step.

Replicate: required/typed validation per field type, error → select first block with an error and "Fix" badge, "Page not saved" error toast, unsaved-changes guard, field outline scroll-spy, repeater (add/remove/move, collapse rows, grid/list/rows layouts), image fields via the picker, status/published_at behaviour, activity-log entries, frontend revalidation ping, entry list drag-reorder and delete confirm (admins/owners only).
Tests: `LivewireEditorsTest` (19, all LIVEWIRE-COUPLED, rewrite as HTTP tests against the new endpoints with the same assertions), `SiteScopingTest` Livewire tests (15, same treatment), `SiteContentPagesTest` (screens load), `ApiTest` (published payload).
Gaps: no test for drag-and-drop mechanics, unsaved guard, outline scroll-spy, Repeater UI. Heavy manual checklist (section 11).

**Step 13: Cleanup**
Remove Livewire and everything listed at the end of section 3, drop legacy CSS classes, remove `@source` Blade lines, update `CLAUDE.md`/`AGENTS.md` frontend sections (Blade layouts, `public/js` convention, Livewire references). Run the full suite and `npm run build`.

---

## 9. Livewire behaviors that don't map cleanly

| Livewire today | Used where | Inertia/React equivalent | Risk |
|---|---|---|---|
| `wire:model` (deferred, sent on submit) | all editor fields | local state in `useForm`; sent on submit | none; same timing. Large `blocks` array in one form: keep state in one `useForm` and avoid re-rendering every field on each keystroke (memoise block cards) |
| `wire:model.live(.debounce.300ms)` | picker search + folder | controlled input + debounced request | race: stale responses. Inertia cancels superseded visits by default; verify |
| `wire:submit="save"` + validation errors per field | editors | `form.post(...)`; `form.errors['blocks.0.content.headline']` uses the same dotted keys | error keys stay identical (tests assert them) |
| Validation on every Livewire request | n/a | server validation only on submit | none: no real-time validation exists today |
| `wire:sort` (drag reorder, Livewire 4 plugin) | block list, entry list | needs a DnD lib (`@dnd-kit` is the usual one) or up/down buttons | new dependency + accessibility; keyboard reorder must be kept. Entry list persists on drop; block list only changes state until Save |
| `wire:click="toggleVisibility"`, `selectBlock` | block list | plain `setState` | none |
| Nested component with `#[Modelable]` (`media-picker wire:model`) | image fields | controlled `value`/`onChange` | simpler |
| `WithFileUploads` + `wire:model="file"` temp upload | picker upload | multipart POST via `useForm`/`router.post` (progress available) | new endpoint contract (needs the new media id back) |
| `wire:confirm` | entry delete | `AlertDialog` | none |
| `wire:loading.attr="disabled"` | picker upload | `form.processing` | none |
| `wire:poll` | **not used** | n/a | none |
| `wire:lazy` / pagination component | **not used** | pagination is server `paginate()` + links | convert paginator to props; keep `withQueryString()` |
| Component events `editor-dirty`/`editor-saved` + `beforeunload` JS | unsaved guard | `form.isDirty` + `beforeunload` + Inertia `router.on('before')` | internal navigation (sidebar clicks) must also prompt; not handled today either (only tab close/reload), so keep parity and don't over-build |
| `toast` browser event dispatched from PHP | editor toasts | return flash (`toast()` helper) and redirect back; shared `toasts` prop | **Behaviour change:** Livewire saves don't reload the page; Inertia `post` back to the same URL re-renders props. Use `preserveScroll: true` and `preserveState` so the selected block and scroll position survive |
| Server-driven `selectedBlockId` after validation failure | page editor | compute in client from `form.errors` | keep exact rule: first block with an error |
| Redirect after create entry (`redirectRoute`) | entry editor | controller returns `redirect()->route('collections.edit')`; Inertia follows | none |
| `session('toasts')` flash + Livewire `dispatch('toast')` | everywhere | single path: shared prop | none |
| Alpine `x-data` (modal, copy button, repeater row, history expand) | many | React state, `Collapsible`, `navigator.clipboard` | none |
| Blade `old()`/`@error` | all forms | `form.errors` + `useForm` defaults; dialogs reopen from `errors` | rename-dialog trick (`_rename` hidden input) is no longer needed |
| Server-rendered HTML status badge (`PageStatus::badge()`) | tables | send `{label, tone}` | small PHP change at that step |

---

## 10. Risks and open questions

### Risks
1. **Editors are a rewrite, not a port.** Highest regression risk: validation, reorder, published-at, activity log, revalidation ping. Mitigation: rewrite the 34 Livewire-coupled tests as HTTP tests *first*, make them pass against the new endpoints, then build the UI.
2. **ACL fail-closed:** every new endpoint is a 404 until added to `config/acl.php` under the right role. Add a test per endpoint for editor/admin/owner.
3. **Visual drift** (largest fidelity risk is the shadcn style vs today's look, section 4). No screenshot tooling exists.
4. **Boundary navigation** between Blade and Inertia pages causes full reloads; the sidebar must know which items are migrated.
5. **`shadcn init` overwriting `app.css`** and generating a dark theme.
6. **Vite 8 + `@vitejs/plugin-react`** compatibility unverified.
7. **Inertia error handling** of the many deliberate 404/403/422 responses (ACL, scoping, `abort(422, …)`). Without an Inertia error page the user sees a modal with raw HTML.
8. **Tests asserting Blade output** (`assertSee`) break by design at the port of those pages: pages list, collections list, media library, history, and the `Used in 2` / `Sunset-Beach.jpg` assertions in `SiteScopingTest`. Rewrite them with `assertInertia` (`inertiajs/inertia-laravel` ships it) when each screen moves. Most GET tests only check status and survive.
9. **Test DB differs from runtime DB:** tests use SQLite in memory; `.env` points to MySQL while `CLAUDE.md` says PostgreSQL. Not a migration issue, but media search uses `lower(...) like ... escape` raw SQL, worth knowing.
10. **Bundle/runtime:** admin-only audience, so bundle size is a low concern; route-level code splitting is automatic with page-per-file resolution.

### Bugs found by Phase 1 (documented, not fixed)
1. **`GET /login` while signed in returns 500** (`UrlGenerationException`): `guest` middleware redirects to the default `dashboard` route, which needs `{site}`. Fix is one line (`redirectUsersTo` in `bootstrap/app.php`). Pinned by `AuthAndAccountTest::test_a_signed_in_user_visiting_login_gets_a_500_today`.
2. **Site update silently ignores a posted `slug`** (`prepareRequest` nulls it before the `prohibited` rule runs, so "The slug cannot be changed." is unreachable). Harmless but misleading. `AdminAreaTest::test_a_slug_posted_on_update_…`.
3. **Media search only searches the current folder** unless "Include subfolders" is ticked, contradicting the controller's doc comment. This is what made an existing test fail (fixed in the test, behaviour pinned by `SiteMediaTest`).
4. **Admin can remove or demote the last owner** of a site (the last-owner guard exists only on the site-level Users page). Pinned in `AdminAreaTest`.

### Questions for you
**Stack**
1. TypeScript yes? (recommended yes)
2. SSR no? (recommended no; skip the Node process and Cloud toggle)
3. Route URLs in React: (a) add Laravel **Wayfinder** (typed route helpers, used by the official kit), (b) add Ziggy, or (c) pass the few needed URLs as props and use a tiny `route()` helper for `/{site}/…` paths. I lean (c) for least dependency, but (a) gives compile-time safety. Your call.
4. Icons: keep Hugeicons (need to confirm the React package and that every icon used (I have not counted them) is in its free set) or switch to lucide (shadcn default, slight visual change)?
5. Test runner: you asked for Pest, but Pest isn't installed and I may not install packages, so Phase 1 used the project's existing **PHPUnit** (same assertions; the tests are plain classes). Do you want Pest added later (a dependency change you must approve) or stay on PHPUnit?

**shadcn / UI**
6. Selects: keep native `<select>` styled like Input (my recommendation) or switch to Radix Select?
7. Toasts: Sonner, or port the current toast behaviour (positions, sticky errors, hover-pause)?
8. Sidebar: custom (recommended) or shadcn Sidebar?
9. Drag-and-drop for blocks and entries: add `@dnd-kit` (keyboard support included), or replace dragging with up/down buttons like the repeater already has?
10. shadcn style/base colour at `init`: pick the one closest to today (I'll adjust classes either way). OK to proceed with "neutral" and hand-merge tokens?
11. Dark mode: confirm none (I will delete the placeholder `.dark` block).

**Behaviour**
12. Editor save: the page editor currently keeps reorder/hide changes client-side until Save. OK to keep that exactly (one POST with the whole block list)?
13. How should `abort(422, 'message')` cases (own account, last owner) be shown: as a toast, or inline in the card? Today they are raw error pages.
14. Unsaved-changes guard: parity only (tab close/reload), or also on in-app navigation?
15. Should step 5 (admin site detail) also be split into smaller sections/tabs, or kept as the current one long page?

**Process**
16. Update `CLAUDE.md`/`AGENTS.md` (Blade layouts, `public/js` convention, Livewire notes) as part of step 13, or do you want to own that?
17. One PR per step (14 PRs), or group steps 3–6 and 7–10?

---

## 11. Per-step verification

**Always, after each step**
- `php artisan test --testsuite=Feature` (all 188 stay green except tests deliberately rewritten for the migrated screen) and `vendor/bin/pint --dirty --format agent`.
- `npx tsc --noEmit` and `npm run build`.
- ACL spot check: log in as admin / owner / editor and confirm the sidebar items and a forbidden URL (404).
- Side-by-side with the old Blade page (git stash/branch) using the same data: layout, spacing, colours, empty state, error state.
- Browser console clean; no horizontal scroll at 375 px (the layout is responsive today).

**Per-step manual extras**
- Steps 1/2/4/10: wrong input shows the same messages; values stay in the form; success toast shows once (not again on refresh/back).
- Step 4/5/10: one-time password/token appears once, copy works, disappears after reload.
- Step 5/10/11: every destructive action asks for confirmation and cancelling does nothing.
- Step 11: the full media checklist in section 8.
- Step 12 checklist: edit each field type; leave a required field empty (error under the field, "Fix" badge, jumps to the block); reorder + hide + save, reload, order kept; publish then unpublish (date kept); image pick/upload/duplicate upload/clear; repeater add/remove/move; entry create (redirect to edit, slug auto-generated, duplicate title gets `-2`); entry reorder persists on drop; editor (not admin) sees no delete; navigating away with unsaved edits prompts; frontend revalidation ping fires (check the site's endpoint log).
- Final step: `grep -r "wire:\|livewire\|x-data" resources` returns nothing.

---

## 12. Sources
- [server-side setup]: https://inertiajs.com/docs/v3/installation/server-side-setup.md
- [client-side setup]: https://inertiajs.com/docs/v3/installation/client-side-setup.md
- [upgrade guide]: https://inertiajs.com/docs/v3/getting-started/upgrade-guide.md (requirements: PHP 8.2+, Laravel 11+, React 19+; Axios removed; layouts array form; `Inertia::optional()`)
- [Inertia SSR]: https://inertiajs.com/docs/v3/advanced/server-side-rendering.md (Node 22+, `build:ssr`, `inertia:start-ssr`, falls back to client rendering)
- [Cloud compute]: https://laravel.com/cloud/docs/compute ("Use Inertia SSR" toggle on the App cluster; `npm run build:ssr`)
- [shared data]: https://inertiajs.com/docs/v3/data-props/shared-data.md · [flash data]: https://inertiajs.com/docs/v3/data-props/flash-data.md (listed by the docs; not read in full)
- Forms / `useForm` / `<Form>` / file uploads: https://inertiajs.com/docs/v3/the-basics/forms.md
- Partial reloads: https://inertiajs.com/docs/v3/data-props/partial-reloads.md · WhenVisible: https://inertiajs.com/docs/v3/data-props/load-when-visible.md · polling: https://inertiajs.com/docs/v3/data-props/polling.md (listed, not read; not needed, nothing polls)
- Laravel starter kits (React kit = Inertia 3, React 19, Tailwind 4, shadcn/ui; Livewire is a separate kit): https://laravel.com/docs/13.x/starter-kits.md
- [shadcn Laravel]: https://ui.shadcn.com/docs/installation/laravel · [shadcn Vite]: https://ui.shadcn.com/docs/installation/vite · Tailwind v4: https://ui.shadcn.com/docs/tailwind-v4 · [shadcn theming] (token list, adding new tokens via `@theme inline`): https://ui.shadcn.com/docs/theming

Not verified from official docs (flagged where used): Inertia error-page handling, `@vitejs/plugin-react` support for Vite 8, Hugeicons React package coverage, Cloud pricing for SSR.
