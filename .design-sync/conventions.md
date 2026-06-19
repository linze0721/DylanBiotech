# @dylan/ui — how to build with this design system

A small React component library for the Dylan Biotech apps. Components are imported
from `@dylan/ui` and are **pre-styled via props** — you compose them and add layout
with the brand's Tailwind tokens. Brand primary is indigo `#6260FF`.

## Setup / wrapping
- **No provider is required.** Buttons, inputs and the carousel render correctly on
  their own. MUI-based pieces (`GradientButton`, `StyledInput`) self-style at runtime.
- `Button` and `ActionButton` render a router `<Link>` only when you pass an `href`
  prop. Omit `href` (use `onClick`) unless the host app has a React Router context.

## Styling idiom
Two layers, both already wired by the design system:

1. **Component props carry the design language — prefer them over CSS.**
   - `Button`: `variant` = `primary | secondary | outline | ghost | danger | white`
     plus action variants (`action-edit|delete|view|duplicate|history`); `size` =
     `sm | md | lg | icon`; `isLoading`, `leftIcon`, `rightIcon`, `fullWidth`.
   - `GradientButton`: `gradient` = `primary | secondary`; `loading`; MUI `ButtonProps`.
   - `ActionButton`: `action` = `edit | delete | view | duplicate | history`; `loading`.
   - `DataTable`: `columns` (`{ key, label, align?, render? }[]`), `data`, `rowKey`,
     `pagination`, `loading`, and `emptyTitle`/`emptyMessage` for the empty state.
   - `InfoRow`: `icon` / `label` / `value` / `mono`. `SectionCard`: `title` / `icon` / children.
   - `StyledInput`: any MUI `TextFieldProps` (`label`, `helperText`, `error`, `multiline`…).

2. **For your own layout/surfaces, use these Tailwind v4 utility tokens** (the same
   semantic tokens the components use — they resolve to the brand palette):

   | Token family | Names |
   |---|---|
   | Brand | `bg-primary` (#6260FF), `text-primary`, `hover:bg-accent`, `text-accent`, `bg-secondary` |
   | Surfaces | `bg-surface` (white), `bg-surface-highlight` (slate-100), `bg-background` (slate-50) |
   | Text | `text-text-primary` (slate-900), `text-text-secondary` (slate-500) |
   | Borders | `border-border-subtle` (slate-200) |
   | Helpers | `.card-base` (surface card w/ border+shadow), `.table-header`, `.table-cell` |

   Standard Tailwind utilities (spacing, fl/grid, `rounded-*`, `shadow-*`, the default
   color palette like `text-emerald-600`) are all available too.

## Where the truth lives
- Component styles + tokens: the design system's `styles.css` and its `@import` closure
  (the compiled `_ds_bundle.css`).
- Per-component API + usage: each component's `<Name>.d.ts` (props) and `<Name>.prompt.md`.

## Idiomatic snippet
```tsx
import { Button, DataTable, SectionCard } from '@dylan/ui';

function ProductsPanel({ products, onAdd }) {
  const columns = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    { key: 'price', label: 'Price', align: 'right' as const },
  ];
  return (
    <div className="bg-background p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-text-primary">Inventory</h1>
        <Button variant="primary" onClick={onAdd}>New product</Button>
      </div>
      <DataTable columns={columns} data={products} rowKey={(r) => r.id} />
    </div>
  );
}
```
