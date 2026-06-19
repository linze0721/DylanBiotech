# design-sync notes — @dylan/ui → "Dylan Biotech UI"

Repo-specific gotchas for future syncs. Read this before re-running.

## Build / entry
- `@dylan/ui` is **source-only** (`main: ./src/index.ts`, no `dist/`, no build script).
  The converter runs in **synth-entry mode**: pass `--entry ./packages/ui/src/index.ts`
  so it resolves the package dir and synthesizes the bundle from `src/`. There is no
  `cfg.buildCmd` — nothing to pre-build for the package itself.
- Run with `--node-modules packages/ui/node_modules` (react lives there; repo root has none).
- 8 components, all PascalCase value exports from `src/index.ts`. `types/carousel` exports
  type-only symbols (correctly excluded).

## Styling (the important part)
- The package ships **no CSS and no Tailwind config**. Components are styled by their host
  app via Tailwind v4 utilities + semantic CSS-var tokens. Two styling systems coexist:
  Tailwind utilities (Button, ActionButton, InfoRow, SectionCard, DataTable, AnimatedCarousel)
  and MUI/emotion (GradientButton, StyledInput, Button's spinner, carousel) which self-styles
  at runtime via MUI's **default** theme (the repo's `client/src/theme.ts` is deprecated — no
  live MUI ThemeProvider, so no `cfg.provider` is needed).
- The semantic tokens `@dylan/ui` uses (`surface`, `accent`, `text-primary`, `text-secondary`,
  `border-subtle`, `surface-highlight`) are defined in **`admin/src/index.css`** — the admin
  app is the package's primary consumer. The client app only defines `primary`/`secondary`.
- A consuming app's *compiled* CSS is purged (only classes that app uses), so it is NOT a
  reliable DS stylesheet. Instead `cfg.cssEntry` points at **`packages/ui/.ds-styles.css`**,
  a Tailwind v4 build that scans the package's own `src/` so EVERY variant is styled.
- **Regenerate `.ds-styles.css`** (do this whenever the components' classNames change):
  ```sh
  cd .ds-sync && npm i tailwindcss @tailwindcss/cli      # if not already installed
  node node_modules/@tailwindcss/cli/dist/index.mjs -i ../.design-sync/tw-input.css -o ../packages/ui/.ds-styles.css
  ```
  The recipe is the committed **`.design-sync/tw-input.css`** (a working copy is also staged
  into `.ds-sync/`). It imports tailwindcss, `@source "../packages/ui/src"`, a safelist of the
  full semantic utility set (`@source inline(...)`), the admin
  `@theme` tokens + `:root` values, and the literal `.card-base`/`.table-header`/`.table-cell`
  rules from `admin/src/index.css` that DataTable references directly.

## Render check / capture
- No Playwright browser is installed. The render check + capture use the system Chrome via
  `DS_CHROMIUM_PATH=/usr/bin/google-chrome` (only `playwright` JS is installed in `.ds-sync`,
  with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`). Set that env on every validate/capture/driver run.
- **AnimatedCarousel uses framer-motion entrance animations** (slides start at `opacity: 0`).
  `package-capture.mjs` freezes the clock (`page.clock.setFixedTime`), so the animation never
  advances and isolated captures come up blank. Fix: capture with **reduced motion** — the
  component's `useReducedMotion()` hook then sets `initial={false}` and content renders at full
  opacity. The staged `package-capture.mjs` was edited to add `reducedMotion: 'reduce'` to
  `newPage(...)`. The live `<Name>.html` (what the product renders) is unaffected and shows the
  slide correctly. Carousel previews pass `height="h-96"` (h-64/h-72 are NOT in the compiled CSS;
  h-96 is the component's own default, so it is scanned and present).

## Known render warns (triaged — not new on re-sync)
- `[TOKENS_MISSING]` for `--swiper-*` (swiper sets these at runtime) and `--my-color` /
  `--my_variable` (Tailwind v4 arbitrary-value utility stubs like `bg-(color:--my-color)` that
  reference user-supplied vars by design). All expected; non-blocking.

## Re-sync risks (watch-list)
- `packages/ui/.ds-styles.css` is a **generated** Tailwind build committed as a sync input. If
  the admin tokens in `admin/src/index.css` change, or components add new utility classes,
  regenerate it (command above) or previews go unstyled. The `@theme` token VALUES are inlined
  into `.ds-sync/tw-input.css` — if the admin palette changes, update both.
- The reduced-motion capture edit lives in the gitignored `.ds-sync/` staging, so a fresh clone
  re-copies the stock script and loses it. On re-sync, the 8 grades carry forward from the
  uploaded `_ds_sync.json` (no recapture) UNLESS a preview's source changed — if you DO recapture
  AnimatedCarousel, re-apply the `reducedMotion: 'reduce'` edit first or it will look blank.
- Synth-entry mode means `.d.ts` contracts come from the TS source via ts-morph (no shipped
  `.d.ts`); upstream type changes propagate as-is. Adding a real build to `@dylan/ui` would
  strengthen the emitted prop contracts.
