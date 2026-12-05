---
name: component-structure
description: Use when creating, splitting or moving React components, writing or editing a Next.js page.tsx, or deciding which file and folder a component belongs in. Also use when a .tsx file holds more than one component, or a page.tsx wraps its content in Suspense, providers or layout markup.
---

# Component structure

## Core rule

**One component per file. `page.tsx` only lists the page's sections. A component lives next to the only page (or layout) that uses it, or in `components/` once two or more use it.**

## Where each file goes

| The component is… | File goes in | Example |
|---|---|---|
| A section or piece used by **one** page | `components/` folder next to that `page.tsx` | `app/[locale]/admin/(console)/shops/components/shop-table.tsx` |
| Used only by **one layout** | `components/` folder next to that `layout.tsx` | `app/[locale]/admin/(console)/components/admin-shell.tsx` |
| Used by **several** pages in one area | `components/<area>/` at the project root | `components/admin/admin-shell.tsx` |
| Used across areas (e.g. auth pages and the storefront) | `components/site/` | `components/site/store-stamp.tsx` |
| Used across the whole app | `components/` (or `components/site/`, `components/auth/`, …) | `components/site/logo.tsx` |
| A shadcn primitive | `components/ui/` (added with the shadcn CLI) | `components/ui/table.tsx` |

Moving rule: when a second page starts using a page-local component, move it up to `components/<area>/` in the same change and update both imports.

Hooks, query hooks and helpers follow the same rule: used by one page → that page's folder (`shops/hooks/`, `shops/lib/`); shared → `hooks/` or `lib/`. A hook never lives in `components/`.

API clients (`lib/api/*`) and validation schemas (`lib/validations/*`) stay in `lib/` whoever uses them: each module mirrors one backend resource.

## One component per file

- File name is the component name in kebab-case: `ShopTable` → `shop-table.tsx`, `SortableHead` → `sortable-head.tsx`.
- Each file exports exactly one component, as a named export (`export function ShopTable`).
- Small pieces get their own file too: a row menu, a sortable header, a count card, a pagination bar.
- Non-component values the component needs (constants, types, parser maps) go in a `.ts` file next to it, not as a second export of the `.tsx` file.
- A provider exports only the provider: its context goes in `lib/<name>-context.ts`, its hook in `hooks/use-<name>.ts` (e.g. `SessionProvider`, `SessionContext`, `useSession`).

## What page.tsx contains

A page file does three things and nothing else:

1. `generateMetadata` (if the page has a title).
2. `setRequestLocale(locale)` from `params`.
3. Return the page's sections, in order, as siblings in a fragment.

```tsx
// app/[locale]/admin/(console)/shops/page.tsx
import { setRequestLocale } from "next-intl/server";

import { adminMetadata } from "@/components/admin/admin-placeholder";
import type { routing } from "@/i18n/routing";

import { ShopsHeader } from "./components/shops-header";
import { ShopSummaryCards } from "./components/shop-summary-cards";
import { ShopTable } from "./components/shop-table";

export const generateMetadata = adminMetadata("shops");

export default async function AdminShopsPage({
  params,
}: PageProps<"/[locale]/admin/shops">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <ShopsHeader />
      <ShopSummaryCards />
      <ShopTable />
    </>
  );
}
```

The page has no `<Suspense>`, providers, `<div className=…>` wrappers or data fetching. Spacing between sections comes from the layout or from each section's own margin.

## Splitting a page into sections

One section per visible block on the page, named after what it shows: header, summary cards, table, form, etc. Each section owns everything it needs:

- **Data:** the section calls its own query hook (`useShopCounts()` in `ShopSummaryCards`, `useShopList()` in `ShopTable`). Sections share data through the TanStack Query cache or the URL (nuqs), not by the page passing props down.
- **Suspense:** a section that reads the URL (`useSearchParams`, nuqs `useQueryState(s)`) wraps the child that reads it in `<Suspense>` inside its own file, closest to the hook (Next.js recommendation), so the other sections still prerender:

```tsx
// shops/components/shop-table.tsx
export function ShopTable() {
  return (
    <Suspense fallback={<ShopTableSkeleton />}>
      <ShopTableContent />
    </Suspense>
  );
}
```

  `ShopTableContent` and `ShopTableSkeleton` each live in their own file in the same `components/` folder.

## Example layout (admin shops page)

```
app/[locale]/admin/(console)/shops/
  page.tsx                      # metadata + 3 sections
  hooks/
    use-shop-queries.ts         # useShopCounts, useShopList, useShopKyc, useShopAction (only this page)
  components/
    shops-header.tsx            # title + description
    shop-summary-cards.tsx      # 4 read-only totals
    count-card.tsx              # one total with count-up
    shop-table.tsx              # Suspense boundary for the URL-driven table
    shop-table-content.tsx      # toolbar + table + pagination, reads the URL
    shop-table-skeleton.tsx     # fallback while the URL is read
    shop-toolbar.tsx            # search box + status filter
    sortable-head.tsx           # clickable column header
    shop-row-menu.tsx           # ⋮ actions per row
    shop-pagination.tsx         # numbered pages
    shop-action-dialog.tsx      # approve / reject / lock confirmation
    shop-detail-dialog.tsx      # KYC details
components/admin/               # shared by several admin pages
  admin-shell.tsx
  admin-centered.tsx
```

## Common mistakes

| Mistake | Fix |
|---|---|
| A page-level component file with helper components below it (`function RowMenu`, `function SortableHead`) | Move each to its own file in the same `components/` folder |
| `page.tsx` returns `<Suspense><BigComponent/></Suspense>` | Split `BigComponent` into sections; the section that reads the URL owns the boundary |
| A component used only by `/admin/shops` placed in `components/admin/` | Move it to `shops/components/` |
| Two pages import from another page's `components/` folder | Move the component to `components/<area>/` |
| One `.tsx` exporting a component plus constants used elsewhere | Move the constants to a `.ts` file next to it |
