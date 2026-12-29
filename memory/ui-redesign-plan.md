---
name: ui-redesign-plan
description: Plan to redesign Next.js inventory app as a practical business tool
---
## Redesign Plan — Inventory & Ledger App (UI only)

### 1. Overview
Transform the app from a generic AI template into a practical business-tool interface. All changes are UI-only; no logic, API, or database modifications.

### 2. Current State (snapshot)
- **Root layout**: `client/app/layout.js` → `globals.css`
- **App shell**: `client/components/AppShell.js` renders topbar + sidebar + content
- **Nav icons**: Text symbols (`▦`, `▣`, `$`, `+`, `⇡`, `☰`, `≡`, `⚙`) — to be replaced with `lucide-react`
- **Shared UI**: `client/components/ui.js` provides `StatusPill`, `Alert`, `Empty`, `Pager` only
- **globals.css**: Custom properties, form/input/button styles, `.pwd-field`, `.pwd-toggle`
- **Pages**: dashboard, inventory, orders, sales, price-list, accounts, settings — each build with raw JSX/inline styles
- **Dependencies**: `lucide-react` not installed yet

### 3. Goals per requirement

| Requirement | How |
|---|---|
| Yellow as accent only: main button & active menu item | Keep `--brand: #ffd700` for `.btn-primary` / `.nav-active`; restrict yellow use to those two |
| White or dark top bar | Set top bar background to `--cream: #f3f4f6` (off-white) or dark `#111827`; adjust text color accordingly |
| Replace text-symbol icons with `lucide-react` | Install `lucide-react`, replace each NAV icon string with `<LucideIcon />` component (e.g., `Menu`, `Home`, `Folder`, `Plus`, `ArrowUp`, `List`, `Lock`, `Cog`) |
| Consistent spacing scale, smaller corner radius, compact inputs/table rows | Add CSS variables: `--space-xs: 4px`, `--space-sm: 8px`, `--space-md: 12px`, `--space-lg: 16px`; reduce `--radius` from 6px to 4px; tighten input padding; make table rows compact (height ~36px, small font) |
| No gradients, emojis or decorative filler | Remove any gradient backgrounds; remove emoji characters from UI; keep only functional icons |
| Change only UI, not logic/API/database | All edits confined to CSS, component files, and nav definitions — no API calls, models, or DB changes |

### 4. Plan — Phase 1: Foundation & Shared Components
1. **Add `lucide-react` dependency**: `npm i lucide-react` (or `yarn add lucide-react`)
2. **Create shared component directory** under `client/components/`:
   - `Button.js` — primary (yellow accent), secondary (ghost), small variants
   - `Input.js` — compact input with consistent padding, focus style, label layout
   - `Card.js` — padded container with small radius, no gradient
   - `Modal.js` — simple dialog with header/body/footprint, `Escape` to close, click-away dismiss
   - `Table.js` — thin-stripes table with compact rows, small font, striped variant
3. **Update `globals.css`**:
   - Define spacing scale vars (`--space-*`)
   - Reduce `--radius` to 4px
   - Tighten input styles: `padding: 6px 10px`; font-size 13px
   - Button base: `border-radius: 4px`; primary style uses `--brand: #ffd700`
   - Top bar: background `#f3f4f6` (--cream), text `--ink: #111827`
   - Remove any gradient backgrounds; ensure no emoji in generated CSS

### 5. Plan — Phase 2: Navigation (AppShell)
4. **Replace all text-symbol nav icons** in `client/components/AppShell.js` NAV array with `<LucideIcon />` from lucide-react:
   - `▦` → `Menu` (or `Grid`) 
   - `▣` → `Square` 
   - `$` → `DollarSign`
   - `+` → `Plus`
   - `⇡` → `ArrowUpBar` or `ChevronUp`
   - `☰` → `Menu` (or `Layout`)
   - `≡` → `Layout` (or `Sidebar`)
   - `⚙` → `Cog`
5. **Active menu item**: `.nav-active` keeps yellow accent (`--brand`) — no extra styles needed

### 6. Plan — Phase 3: Page Updates (use shared components)
6. **Dashboard** (`client/app/(app)/dashboard/page.js`): Replace inline styles with `<Card>`, `<Table>`, `<Button>`; compact stats grid
7. **Inventory** (`client/app/(app)/inventory/page.js` + `client/app/(app)/inventory/new/page.js`): Use `<Input>` for quantity edits; `<Table>` for product list; `<Button>` for actions; add Modal for stock adjustments
8. **Orders** (`client/app/(app)/orders/page.js`, `.../orders/new/page.js`, `.../orders/[id]/page.js`): Table of orders with compact rows; action buttons
9. **Sales** (`client/app/(app)/sales/page.js`, `.../sales/new/page.js`, `.../sales/[id]/page.js`): Same pattern — form with `<Input>`, `<Button>`, order table
10. **Price List** (`client/app/(app)/price-list/page.js`): Table of products/prices
11. **Accounts/Ledger** (`client/app/(app)/accounts/page.js`, `.../accounts/[id]/page.js`): Transaction table; pills/status labels already exist; use `<Card>` for forms
12. **Settings** (`client/app/(app)/settings/page.js`): Form with `<Input>`, `<Button>`; update company name, defaults

### 7. Plan — Phase 4: Verification
- Run `npm run build` — ensure no breakage
- Visually confirm: yellow only on primary buttons + active nav item; top bar off-white; sidebar uses lucide icons; inputs compact; tables compact; no gradients/emojis
- Test core flows: login, product add, stock update, order creation, ledger entry — all logic unchanged

### 8. Next steps (after plan approval)
- Execute Phase 1 (install lucide-react, create shared components, update globals.css)
- Execute Phase 2 (replace nav icons)
- Execute Phase 3 (update each page to use shared components)
- Execute Phase 4 (build & verify)

---
*Plan created before any edits. All changes UI-only. No logic/API/DB modifications.*